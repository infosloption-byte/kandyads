import type {FastifyInstance,FastifyRequest} from 'fastify';
import {randomUUID} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {mkdir,writeFile,unlink,stat} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {z} from 'zod';
import {prisma} from '../../lib/prisma.js';
import {env} from '../../config/env.js';
import {actorId,writeAudit} from '../audit/audit.service.js';
import {mediaTypes,validMedia,byteRange,IMAGE_LIMIT,VIDEO_LIMIT} from './media-format.js';
import type {MediaType} from './media-format.js';

const dir=resolve(env.WEBSITE_MEDIA_DIR);
const idSchema=z.string().uuid();
const nameSchema=z.string().trim().min(1).max(200).refine(s=>!/[\x00-\x1f\x7f]/.test(s),'Invalid file name');
const uploadSchema=z.object({name:nameSchema,type:z.enum(mediaTypes)});
type Row={id:string;name:string;mimeType:MediaType;sizeBytes:number;archived:boolean|number;createdAt:Date;updatedAt:Date};
const view=(r:Row)=>({...r,archived:Boolean(r.archived),url:'/api/v1/public/website-media/'+r.id});
async function editor(request:FastifyRequest){
 const id=actorId(request);if(!id)return false;
 const user=await prisma.user.findUnique({where:{id},include:{role:{include:{permissions:{include:{permission:true}}}}}});
 return Boolean(user&&user.status==='ACTIVE'&&user.role.permissions.some(p=>p.permission.key==='settings.write'));
}
async function find(id:string){return (await prisma.$queryRaw<Row[]>`SELECT * FROM WebsiteMedia WHERE id=${id}`)[0];}
export async function websiteMediaRoutes(app:FastifyInstance){
 // Scoped binary parser: no multipart or base64 overhead; authentication runs before parsing.
 app.addContentTypeParser('application/octet-stream',{parseAs:'buffer',bodyLimit:VIDEO_LIMIT},(_request,body,done)=>done(null,body));
 app.get('/api/v1/website-media',async(request,reply)=>{
  if(!await editor(request))return reply.forbidden('Website management permission required');
  const query=z.object({q:z.string().max(200).optional(),kind:z.enum(['all','image','video']).default('all'),archived:z.enum(['true','false']).default('false'),page:z.coerce.number().int().min(1).max(100000).default(1)}).parse(request.query);
  const pattern='%'+(query.q??'')+'%';const mime=query.kind==='all'?'%':query.kind+'/%';const archived=query.archived==='true';const offset=(query.page-1)*24;
  const rows=await prisma.$queryRaw<Row[]>`SELECT * FROM WebsiteMedia WHERE archived=${archived} AND name LIKE ${pattern} AND mimeType LIKE ${mime} ORDER BY createdAt DESC,id DESC LIMIT 25 OFFSET ${offset}`;
  return {data:rows.slice(0,24).map(view),hasMore:rows.length>24};
 });
 app.post('/api/v1/website-media',{bodyLimit:VIDEO_LIMIT,onRequest:async(request,reply)=>{if(!await editor(request))return reply.forbidden('Website management permission required');}},async(request,reply)=>{
  const input=uploadSchema.parse(request.query);
  if(!Buffer.isBuffer(request.body))return reply.badRequest('Send a binary file');
  const bytes=request.body;const limit=input.type.startsWith('image/')?IMAGE_LIMIT:VIDEO_LIMIT;
  if(bytes.length>limit)return reply.code(413).send({error:{message:'File exceeds the upload size limit'}});
  if(!validMedia(input.type,bytes))return reply.badRequest('File signature does not match the supported media type');
  const id=randomUUID();const file=join(dir,id);
  await mkdir(dir,{recursive:true});await writeFile(file,bytes,{flag:'wx',mode:0o600});
  let row:Row;
  try{row=await prisma.$transaction(async tx=>{
    await tx.$executeRaw`INSERT INTO WebsiteMedia (id,name,mimeType,sizeBytes) VALUES (${id},${input.name},${input.type},${bytes.length})`;
    const next=(await tx.$queryRaw<Row[]>`SELECT * FROM WebsiteMedia WHERE id=${id}`)[0];
    await writeAudit(tx,{userId:actorId(request),action:'WEBSITE_MEDIA_UPLOADED',entity:'WebsiteMedia',entityId:id,afterJson:{name:input.name,mimeType:input.type,sizeBytes:bytes.length}});
    return next;
  });}catch(error){await unlink(file).catch(()=>{});throw error;}
  return reply.code(201).send({data:view(row)});
 });
 app.patch('/api/v1/website-media/:id',async(request,reply)=>{
  if(!await editor(request))return reply.forbidden('Website management permission required');
  const id=idSchema.parse((request.params as {id:string}).id);
  const input=z.object({name:nameSchema.optional(),archived:z.boolean().optional()}).strict().refine(v=>v.name!==undefined||v.archived!==undefined).parse(request.body);
  return prisma.$transaction(async tx=>{
   const old=(await tx.$queryRaw<Row[]>`SELECT * FROM WebsiteMedia WHERE id=${id} FOR UPDATE`)[0];
   if(!old)return reply.notFound('Media not found');
   await tx.$executeRaw`UPDATE WebsiteMedia SET name=${input.name??old.name},archived=${input.archived??Boolean(old.archived)} WHERE id=${id}`;
   const next=(await tx.$queryRaw<Row[]>`SELECT * FROM WebsiteMedia WHERE id=${id}`)[0];
   await writeAudit(tx,{userId:actorId(request),action:'WEBSITE_MEDIA_UPDATED',entity:'WebsiteMedia',entityId:id,beforeJson:{name:old.name,archived:Boolean(old.archived)},afterJson:{name:next.name,archived:Boolean(next.archived)}});
   return {data:view(next)};
  });
 });
 app.get('/api/v1/public/website-media/:id',async(request,reply)=>{
  const id=idSchema.parse((request.params as {id:string}).id);const row=await find(id);
  if(!row)return reply.notFound('Media not found');
  const file=join(dir,id);const info=await stat(file).catch(()=>null);
  if(!info?.isFile()||info.size!==row.sizeBytes)return reply.notFound('Media file unavailable');
  const range=byteRange(request.headers.range,info.size);
  reply.header('Accept-Ranges','bytes').header('X-Content-Type-Options','nosniff').header('Cache-Control','public, max-age=86400').header('Content-Security-Policy',"default-src 'none'; sandbox");
  if(range===null)return reply.code(416).header('Content-Range','bytes */'+info.size).send();
  reply.type(row.mimeType);
  if(range){reply.code(206).header('Content-Range',`bytes ${range.start}-${range.end}/${info.size}`).header('Content-Length',range.end-range.start+1);}
  else reply.header('Content-Length',info.size);
  if(request.method==='HEAD')return reply.send();
  return reply.send(createReadStream(file,range||undefined));
 });
}
