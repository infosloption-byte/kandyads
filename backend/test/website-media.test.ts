import assert from 'node:assert/strict';
import {before,after,test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {buildApp} from '../src/app.js';
import {prisma} from '../src/lib/prisma.js';
import {env,corsOrigins} from '../src/config/env.js';
import {validMedia,byteRange,IMAGE_LIMIT,mediaView} from '../src/modules/website-media/media-format.js';

const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aFz0AAAAASUVORK5CYII=','base64');
const base='/api/v1/website-media';
const unique='cms-media-test-'+randomUUID();
let app:ReturnType<typeof buildApp>,token='';
const created:string[]=[];
const headers=()=>({authorization:'Bearer '+token});
before(async()=>{
 if(process.env.NODE_ENV==='production'||process.env.KANDYADS_TEST_MODE!=='1')throw Error('Use a dedicated test database and KANDYADS_TEST_MODE=1');
 app=buildApp();await app.ready();
 const login=await app.inject({method:'POST',url:'/api/v1/auth/login',payload:{email:'admin@kandyads.lk',password:'ChangeMe!123'}});
 assert.equal(login.statusCode,200,login.body);token=login.json().data.token;
});
after(async()=>{
 if(app){
  for(const id of created){await prisma.$executeRaw`DELETE FROM WebsiteMedia WHERE id=${id}`;await unlink(resolve(env.WEBSITE_MEDIA_DIR,id)).catch(()=>{});}
  await app.close();await prisma.$disconnect();
 }
});
test('media signatures and byte-range parsing reject invalid input',()=>{
 assert.equal(validMedia('image/png',png),true);
 assert.equal(validMedia('image/png',Buffer.from('<html>not an image</html>')),false);
 assert.equal(validMedia('video/mp4',png),false);
 assert.deepEqual(byteRange('bytes=0-9',100),{start:0,end:9});
 assert.deepEqual(byteRange('bytes=-10',100),{start:90,end:99});
 assert.deepEqual(byteRange('bytes=90-',100),{start:90,end:99});
 assert.equal(byteRange('bytes=100-',100),null);
 assert.equal(byteRange('bytes=0-1,2-3',100),null);
});
test('media uploads, public reads, range requests, filtering, rename and archive',async()=>{
 const target=base+'?'+new URLSearchParams({name:unique+'.png',type:'image/png'});
 const binary={'content-type':'application/octet-stream'};
 const preflight=await app.inject({method:'OPTIONS',url:target,headers:{origin:corsOrigins[0],'access-control-request-method':'POST','access-control-request-headers':'authorization,content-type'}});
 assert.equal(preflight.statusCode,204);assert.equal(preflight.headers['access-control-allow-origin'],corsOrigins[0]);
 assert.equal((await app.inject({method:'GET',url:base})).statusCode,401);
 assert.equal((await app.inject({method:'POST',url:target,headers:binary,payload:png})).statusCode,401);
 const forbidden=app.jwt.sign({sub:'99999999',permissions:['settings.write']});
 assert.equal((await app.inject({method:'POST',url:target,headers:{...binary,authorization:'Bearer '+forbidden},payload:png})).statusCode,403);
 assert.equal((await app.inject({method:'POST',url:target,headers:{...headers(),...binary},payload:Buffer.from('not an image')})).statusCode,400);
 assert.equal((await app.inject({method:'POST',url:target,headers:{...headers(),...binary},payload:Buffer.alloc(IMAGE_LIMIT+1)})).statusCode,413);
 const uploaded=await app.inject({method:'POST',url:target,headers:{...headers(),...binary},payload:png});
 assert.equal(uploaded.statusCode,201,uploaded.body);
 const item=uploaded.json().data;created.push(item.id);
 assert.equal(typeof item.sizeBytes,'number');assert.equal(item.sizeBytes,png.length);assert.equal(item.archived,false);
 const fetchFile=await app.inject({method:'GET',url:item.url});
 assert.equal(fetchFile.statusCode,200);assert.equal(fetchFile.headers['content-type'],'image/png');assert.deepEqual(fetchFile.rawPayload,png);
 const range=await app.inject({method:'GET',url:item.url,headers:{range:'bytes=0-7'}});
 assert.equal(range.statusCode,206);assert.deepEqual(range.rawPayload,png.subarray(0,8));
 assert.equal((await app.inject({method:'GET',url:item.url,headers:{range:'bytes=9999-'}})).statusCode,416);
 const list=async(archived:boolean,kind='all')=>(await app.inject({method:'GET',url:base+'?'+new URLSearchParams({q:unique,archived:String(archived),kind}),headers:headers()})).json().data;
 const listed=(await list(false,'image'))[0];assert.equal(listed.id,item.id);assert.equal(listed.sizeBytes,png.length);assert.equal(typeof listed.sizeBytes,'number');assert.equal((await list(false,'video')).length,0);
 const update=async(payload:object)=>app.inject({method:'PATCH',url:base+'/'+item.id,headers:headers(),payload});
 const renamed=await update({name:unique+' renamed.png'});assert.equal(renamed.statusCode,200,renamed.body);assert.equal(renamed.json().data.sizeBytes,png.length);
 assert.equal((await update({archived:true})).statusCode,200);
 assert.equal((await list(false)).length,0);assert.equal((await list(true))[0].id,item.id);
 assert.equal((await app.inject({method:'GET',url:item.url})).statusCode,200);
 assert.equal((await update({archived:false})).statusCode,200);
 assert.equal((await list(false))[0].id,item.id);
});
