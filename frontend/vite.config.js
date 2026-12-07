import {defineConfig,loadEnv} from 'vite';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {siteResponse} from './server/seo-response.js';
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'VITE_');
 function middleware(server,dev){
  const api=env.VITE_API_URL||(dev?'http://localhost:4000/api/v1':'');
  server.middlewares.use(async(req,res,next)=>{
   const path=new URL(req.url,'http://localhost').pathname;
   const isDocument=['/robots.txt','/sitemap.xml','/llms.txt'].includes(path);
   if(!['GET','HEAD'].includes(req.method)||(!isDocument&&(!String(req.headers.accept).includes('text/html')||path.includes('.')||path.startsWith('/@')||path.startsWith('/api/'))))return next();
   try{
    const template=async()=>dev?server.transformIndexHtml(req.url,await readFile(resolve('index.html'),'utf8')):readFile(resolve('dist/seo-template.html'),'utf8');
    const result=await siteResponse(path,api,template);
    res.statusCode=result.status;for(const [key,value] of Object.entries(result.headers))res.setHeader(key,value);res.end(req.method==='HEAD'?undefined:result.body);
   }catch(error){next(error)}
  });
 }
 return {plugins:[{name:'kandyads-seo',configureServer(server){middleware(server,true)},configurePreviewServer(server){middleware(server,false)}}]};
});
