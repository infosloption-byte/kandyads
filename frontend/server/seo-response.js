import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {cleanPath,renderDocument,sitemap,robots,llms} from '../src/data/seo-model.js';
export async function loadPublished(api){
 if(!api)return {content:{},offline:false};
 try{
  const r=await fetch(api.replace(/\/$/,'')+'/public/website-content',{signal:AbortSignal.timeout(2500),cache:'no-store'});
  if(!r.ok)throw Error('CMS unavailable');
  const result=await r.json();
  if(!result.data||typeof result.data!=='object'||Array.isArray(result.data))throw Error('Invalid CMS response');
  return {content:result.data,offline:false};
 }catch{return {content:{},offline:true}}
}
export async function siteResponse(path,api,template,preview=false){
 path=cleanPath(path);
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 if(preview)headers['X-Robots-Tag']='noindex, nofollow';
 if(path==='/robots.txt')return {status:200,headers:{...headers,'Content-Type':'text/plain; charset=utf-8'},body:robots()};
 const {content,offline}=await loadPublished(api);
 if(path==='/sitemap.xml'||path==='/llms.txt'){
  if(offline)return {status:503,headers:{...headers,'Retry-After':'60','Content-Type':'text/plain; charset=utf-8'},body:'Published content temporarily unavailable. Try again later.'};
  return {status:200,headers:{...headers,'Content-Type':path==='/sitemap.xml'?'application/xml; charset=utf-8':'text/plain; charset=utf-8'},body:path==='/sitemap.xml'?sitemap(content,api):llms(content,api)};
 }
 const {info,html}=renderDocument(await template(),path,content,api);
 const unavailable=offline&&!info.exists&&/^\/(services|projects)\//.test(path);
 return {status:unavailable?503:info.exists?200:404,headers:{...headers,...(unavailable?{'Retry-After':'60'}:{}),'Content-Type':'text/html; charset=utf-8',...(!info.index?{'X-Robots-Tag':'noindex, follow'}:{})},body:html};
}
async function readTemplate(){
 for(const file of ['frontend/dist/seo-template.html','dist/seo-template.html']){
  try{return await readFile(resolve(process.cwd(),file),'utf8')}catch{}
 }
 throw Error('SEO HTML template missing from deployment bundle');
}
export default async function handler(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;res.setHeader('Allow','GET, HEAD');return res.end();}
 const url=new URL(req.url,'https://kandyads.lk');
 const route=url.searchParams.getAll('__ka_route').at(-1)||url.pathname;
 try{
  const result=await siteResponse(route,process.env.VITE_API_URL||'',readTemplate,process.env.VERCEL_ENV==='preview');
  res.statusCode=result.status;for(const [k,v] of Object.entries(result.headers))res.setHeader(k,v);
  res.end(req.method==='HEAD'?undefined:result.body);
 }catch(error){console.error('SEO response failed',error);res.statusCode=503;res.setHeader('Retry-After','60');res.end('Website temporarily unavailable');}
}
