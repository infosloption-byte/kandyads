import {createPasswordHashAsync,needsPasswordUpgrade,verifyPassword} from './password.js';
import {clientAddress,createLoginLimiter} from './login-limit.js';
export {createPasswordHash} from './password.js';
import { Prisma } from '@prisma/client';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';

const loginSchema=z.object({email:z.string().email(),password:z.string().min(8).max(200)});
const changePasswordSchema=z.object({currentPassword:z.string().min(8).max(200),newPassword:z.string().min(8).max(200)}).refine(input=>input.currentPassword!==input.newPassword,{path:['newPassword'],message:'New password must differ from current password'});
function actorId(request:FastifyRequest){const id=Number((request.user as {sub?:string}).sub);return Number.isInteger(id)&&id>0?id:null;}
export async function authRoutes(app:FastifyInstance){
  const limiter=createLoginLimiter();
  app.post('/api/v1/auth/login',{bodyLimit:4096},async(request,reply)=>{
    const input=loginSchema.parse(request.body);
    const attempt=limiter.take(clientAddress(request),input.email);
    if(!attempt.allowed)return reply.header('Retry-After',attempt.retryAfter).code(429).send({error:{code:'RATE_LIMITED',message:'Too many login attempts. Please try again later.'}});
    let success=false;
    try{
      const user=await prisma.user.findUnique({where:{email:input.email},include:{role:{include:{permissions:{include:{permission:true}}}}}});
      const valid=await verifyPassword(input.password,user?.passwordHash??'');
      if(!user||user.status!=='ACTIVE'||!valid)return reply.unauthorized('Invalid email or password');
      if(needsPasswordUpgrade(user.passwordHash)){
        const passwordHash=await createPasswordHashAsync(input.password);
        const updated=await prisma.user.updateMany({where:{id:user.id,passwordHash:user.passwordHash,status:'ACTIVE'},data:{passwordHash}});
        if(updated.count!==1)return reply.unauthorized('Please sign in again');
      }
      const permissions=user.role.permissions.map(x=>x.permission.key);
      const token=await app.jwt.sign({sub:String(user.id),role:user.role.name,permissions},{expiresIn:'8h'});
      success=true;
      return {data:{token,user:{id:user.id,name:user.name,email:user.email,role:user.role.name,permissions}}};
    }finally{attempt.release(success);}
  });
  app.get('/api/v1/auth/me',{onRequest:[async request=>{await request.jwtVerify();}]},async(request,reply)=>{const payload=request.user as {sub?:string};const id=Number(payload.sub);if(!Number.isInteger(id))return reply.unauthorized('Invalid session');const user=await prisma.user.findUnique({where:{id},include:{role:{include:{permissions:{include:{permission:true}}}}}});if(!user||user.status!=='ACTIVE')return reply.unauthorized('Session expired');return {data:{id:user.id,name:user.name,email:user.email,role:user.role.name,permissions:user.role.permissions.map(x=>x.permission.key)}};});
  app.post('/api/v1/auth/change-password',{bodyLimit:4096},async(request,reply)=>{const input=changePasswordSchema.parse(request.body);const id=actorId(request);if(!id)return reply.unauthorized('Invalid session');const user=await prisma.user.findUnique({where:{id}});if(!user||user.status!=='ACTIVE')return reply.unauthorized('Session expired');const attempt=limiter.take(clientAddress(request),user.email);if(!attempt.allowed)return reply.header('Retry-After',attempt.retryAfter).code(429).send({error:{code:'RATE_LIMITED',message:'Too many password attempts. Please try again later.'}});let success=false;try{if(!await verifyPassword(input.currentPassword,user.passwordHash))return reply.unauthorized('Current password is incorrect');const passwordHash=await createPasswordHashAsync(input.newPassword);await prisma.$transaction(async tx=>{const updated=await tx.user.updateMany({where:{id,passwordHash:user.passwordHash,status:'ACTIVE'},data:{passwordHash}});if(updated.count!==1)throw app.httpErrors.conflict('Password changed. Please try again.');await tx.auditLog.create({data:{userId:id,action:'PASSWORD_CHANGED',entity:'User',entityId:String(id),beforeJson:Prisma.DbNull,afterJson:{passwordChanged:true}}});});success=true;return {data:{changed:true}};}finally{attempt.release(success);}});
}