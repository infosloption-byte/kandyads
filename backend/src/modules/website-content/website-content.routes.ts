import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { actorId, writeAudit } from '../audit/audit.service.js';
import { catalog } from './catalog.js';

const pages=['home','about','services','projects','industries','process','contact'] as const;
const pageSchema=z.enum(pages);
type Page=z.infer<typeof pageSchema>;
type Values=Record<string,string>;
type Row={page:string;revision:number;draftJson:string;publishedJson:string;updatedAt:Date;publishedAt:Date|null};
const bodySchema=z.object({revision:z.number().int().nonnegative(),action:z.enum(['save','publish']),values:z.record(z.string(),z.string())}).strict();
const fields=(page:Page)=>catalog.filter(field=>field.page===page);
const decode=(json:string):Values=>JSON.parse(json);
function normalize(page:Page, input:Values):Values {
 const list=fields(page);
 const map=new Map<string,(typeof catalog)[number]>(list.map(field=>[field.key,field]));
 for(const key of Object.keys(input))if(!map.has(key))throw new Error('Unknown field: '+key);
 const result:Values={};
 for(const field of list){
  const value=input[field.key]??field.defaultValue;
  if(value===field.defaultValue)continue;
  if(value.length>(field.kind==='text'?5000:2048))throw new Error(field.label+' is too long.');
  if(!value.trim() && field.kind!=='media')throw new Error(field.label+' is required.');
  if(field.kind==='media' && value!==''){
    if(/[\s"'()<>\\]/.test(value))throw new Error(field.label+' must be a valid media URL.');
    if(!/^\/(?!\/)/.test(value)){
      let url:URL;try{url=new URL(value)}catch{throw new Error(field.label+' must be an HTTPS URL or local path.');}
      if(url.protocol!=='https:'||url.username||url.password)throw new Error(field.label+' must use HTTPS without credentials.');
    }
  }
  if(field.kind==='email'&&!z.string().email().safeParse(value).success)throw new Error(field.label+' must be a valid email.');
  if(field.kind==='phone'&&(!/^\+?[0-9 ()-]+$/.test(value)||!/^\d{7,15}$/.test(value.replace(/\D/g,''))))throw new Error(field.label+' must be a valid phone number.');
  if(field.kind==='whatsapp'&&!/^[1-9]\d{7,14}$/.test(value))throw new Error(field.label+' must contain an international number without +.');
  result[field.key]=value;
 }
 return result;
}
function view(page:Page,row?:Row){
 const defaults=Object.fromEntries(fields(page).map(f=>[f.key,f.defaultValue]));
 const draft=row?decode(row.draftJson):{};
 const published=row?decode(row.publishedJson):{};
 return {page,fields:fields(page),revision:row?.revision??0,draft:{...defaults,...draft},published:{...defaults,...published},hasDraft:JSON.stringify(draft)!==JSON.stringify(published),updatedAt:row?.updatedAt??null,publishedAt:row?.publishedAt??null};
}
async function currentEditor(request:FastifyRequest){
 const id=actorId(request);if(!id)return false;
 const user=await prisma.user.findUnique({where:{id},include:{role:{include:{permissions:{include:{permission:true}}}}}});
 return Boolean(user&&user.status==='ACTIVE'&&user.role.permissions.some(p=>p.permission.key==='settings.write'));
}
export async function websiteContentRoutes(app:FastifyInstance){
 app.get('/api/v1/public/website-content',async(_request,reply)=>{
   reply.header('Cache-Control','no-store');
   const rows=await prisma.$queryRaw<Row[]>`SELECT page,publishedJson FROM WebsiteContent`;
   const data:Values={};
   for(const row of rows){
     const page=pageSchema.safeParse(row.page);if(!page.success)continue;
     const values=decode(row.publishedJson);
     for(const field of fields(page.data))if(typeof values[field.key]==='string')data[field.key]=values[field.key];
   }
   return {data};
 });
 app.get('/api/v1/website-content/:page',async(request,reply)=>{
   if(!await currentEditor(request))return reply.forbidden('Website management permission required');
   const page=pageSchema.parse((request.params as {page:string}).page);
   const rows=await prisma.$queryRaw<Row[]>`SELECT * FROM WebsiteContent WHERE page=${page}`;
   return {data:view(page,rows[0])};
 });
 app.put('/api/v1/website-content/:page',async(request,reply)=>{
   if(!await currentEditor(request))return reply.forbidden('Website management permission required');
   const page=pageSchema.parse((request.params as {page:string}).page);
   const input=bodySchema.parse(request.body);let values:Values;
   try{values=normalize(page,input.values)}catch(error){return reply.badRequest((error as Error).message);}
   return prisma.$transaction(async tx=>{
     await tx.$executeRaw`INSERT IGNORE INTO WebsiteContent (page,draftJson,publishedJson) VALUES (${page},'{}','{}')`;
     const row=(await tx.$queryRaw<Row[]>`SELECT * FROM WebsiteContent WHERE page=${page} FOR UPDATE`)[0];
     if(row.revision!==input.revision)return reply.conflict('Content has changed. Reload the page before saving.');
     for(const [key,value] of Object.entries(values)){
     if(!value.startsWith('/api/v1/public/website-media/'))continue;
     if(!fields(page).some(f=>f.key===key&&f.kind==='media'))continue;
     const id=value.slice('/api/v1/public/website-media/'.length);
     if(!z.string().uuid().safeParse(id).success)return reply.badRequest('Invalid media reference');
     const media=(await tx.$queryRaw<Array<{mimeType:string}>>`SELECT mimeType FROM WebsiteMedia WHERE id=${id}`)[0];
     if(!media)return reply.badRequest('Selected media no longer exists');
     if(key==='home.video.url'?!media.mimeType.startsWith('video/'):!media.mimeType.startsWith('image/'))return reply.badRequest('Selected media type does not match '+key);
   }
   const serialized=JSON.stringify(values);
     if(input.action==='publish'){
       await tx.$executeRaw`UPDATE WebsiteContent SET draftJson=${serialized},publishedJson=${serialized},revision=revision+1,publishedAt=CURRENT_TIMESTAMP(3) WHERE page=${page}`;
     }else{
       await tx.$executeRaw`UPDATE WebsiteContent SET draftJson=${serialized},revision=revision+1 WHERE page=${page}`;
     }
     const next=(await tx.$queryRaw<Row[]>`SELECT * FROM WebsiteContent WHERE page=${page}`)[0];
     await writeAudit(tx,{userId:actorId(request),action:input.action==='publish'?'WEBSITE_CONTENT_PUBLISHED':'WEBSITE_CONTENT_DRAFT_SAVED',entity:'WebsiteContent',entityId:page,beforeJson:{revision:row.revision},afterJson:{revision:next.revision,fieldCount:Object.keys(values).length}});
     return {data:view(page,next)};
   });
 });
}
