import assert from 'node:assert/strict';
import {before,after,test} from 'node:test';
import {buildApp} from '../src/app.js';
import {prisma} from '../src/lib/prisma.js';
import {corsOrigins} from '../src/config/env.js';

const path='/api/v1/website-content/home';
const publicPath='/api/v1/public/website-content';
let app:ReturnType<typeof buildApp>;
let token='';
let original:any;
let prepared=false;
const key='home.HomePage.copy.02';
const request=(method:'GET'|'PUT',url:string,payload?:unknown,auth=token)=>app.inject({method,url,headers:{...(auth?{authorization:'Bearer '+auth}:{}),...(payload?{'content-type':'application/json'}:{})},...(payload?{payload:JSON.stringify(payload)}:{})});
before(async()=>{
 if(process.env.NODE_ENV==='production'||process.env.KANDYADS_TEST_MODE!=='1')throw Error('Use a dedicated test database and KANDYADS_TEST_MODE=1');
 app=buildApp();await app.ready();
 const login=await app.inject({method:'POST',url:'/api/v1/auth/login',payload:{email:'admin@kandyads.lk',password:'ChangeMe!123'}});
 assert.equal(login.statusCode,200);token=login.json().data.token;
 original=(await prisma.$queryRaw<any[]>`SELECT * FROM WebsiteContent WHERE page='home'`)[0];
 prepared=true;
});
after(async()=>{
 if(prepared){
  if(original)await prisma.$executeRaw`UPDATE WebsiteContent SET revision=${original.revision},draftJson=${original.draftJson},publishedJson=${original.publishedJson},updatedAt=${original.updatedAt},publishedAt=${original.publishedAt} WHERE page='home'`;
  else await prisma.$executeRaw`DELETE FROM WebsiteContent WHERE page='home'`;
 }
 if(app)await app.close();await prisma.$disconnect();
});
test('website content: public reads, permissions, draft isolation, publication and conflict checks',async()=>{
 const anonymous=await request('GET',path,undefined,'');assert.equal(anonymous.statusCode,401);
 const denied=app.jwt.sign({sub:'99999999',permissions:[]});
 assert.equal((await request('GET',path,undefined,denied)).statusCode,403);
 const forgedEditor=app.jwt.sign({sub:'99999999',permissions:['settings.write']});
 assert.equal((await request('GET',path,undefined,forgedEditor)).statusCode,403);
 const pages=['home','about','services','projects','industries','process','contact'];
 for(const page of pages){
  const r=await request('GET','/api/v1/website-content/'+page);
  assert.equal(r.statusCode,200,r.body);assert.equal(r.json().data.fields.length>0,page!=='process');
 }
 const initial=await request('GET',path);assert.equal(initial.statusCode,200,initial.body);
 const data=initial.json().data;
 const initialPublic=await request('GET',publicPath,undefined,'');assert.equal(initialPublic.statusCode,200);
 const beforeValue=initialPublic.json().data[key];
 const value='CMS integration test '+Date.now();
 const invalid=await request('PUT',path,{revision:data.revision,action:'save',values:{...data.draft,'contact.email.0':'bad'}});
 assert.equal(invalid.statusCode,400);
 const slides=JSON.parse(data.draft['home.collection.slides']);
 const unsafe=await request('PUT',path,{revision:data.revision,action:'save',values:{...data.draft,'home.collection.slides':JSON.stringify([{...slides[0],image:'javascript:alert(1)'}])}});
 assert.equal(unsafe.statusCode,400);
 const staticWrite=await request('PUT','/api/v1/website-content/process',{revision:0,action:'save',values:{}});assert.equal(staticWrite.statusCode,403);
 const draft=await request('PUT',path,{revision:data.revision,action:'save',values:{...data.draft,[key]:value}});
 assert.equal(draft.statusCode,200,draft.body);assert.equal(draft.json().data.hasDraft,true);
 assert.equal((await request('GET',publicPath,undefined,'')).json().data[key],beforeValue);
 const stale=await request('PUT',path,{revision:data.revision,action:'publish',values:{...data.draft,[key]:value}});
 assert.equal(stale.statusCode,409);
 const publish=await request('PUT',path,{revision:draft.json().data.revision,action:'publish',values:draft.json().data.draft});
 assert.equal(publish.statusCode,200,publish.body);
 assert.equal(publish.json().data.hasDraft,false);
 const publicData=(await request('GET',publicPath,undefined,'')).json();
 assert.equal(publicData.data[key],value);assert.ok(!('draft' in publicData));assert.ok(!('revision' in publicData));
 const collectionKey='home.collection.slides';
 const current=publish.json().data;
 const oldSlides=JSON.parse(current.published[collectionKey]);
 const newSlide={slug:'test-slide',label:'Test slide',title:'New headline',accent:'New accent',description:'New description',image:'',cta:'Contact us',href:'/contact'};
 const entries=[newSlide,...oldSlides.filter((x:any)=>x.slug!==newSlide.slug)];
 const saved=await request('PUT',path,{revision:current.revision,action:'save',values:{...current.draft,[collectionKey]:JSON.stringify(entries)}});
 assert.equal(saved.statusCode,200,saved.body);
 assert.ok(!JSON.parse((await request('GET',publicPath,undefined,'')).json().data[collectionKey]).some((x:any)=>x.slug==='test-slide'));
 const published=await request('PUT',path,{revision:saved.json().data.revision,action:'publish',values:saved.json().data.draft});
 assert.equal(published.statusCode,200,published.body);
 assert.equal(JSON.parse((await request('GET',publicPath,undefined,'')).json().data[collectionKey])[0].slug,'test-slide');
 const removed=await request('PUT',path,{revision:published.json().data.revision,action:'publish',values:{...published.json().data.draft,[collectionKey]:JSON.stringify(oldSlides)}});
 assert.equal(removed.statusCode,200,removed.body);
 assert.ok(!JSON.parse((await request('GET',publicPath,undefined,'')).json().data[collectionKey]).some((x:any)=>x.slug==='test-slide'));
 const homeFields=removed.json().data.fields.map((f:any)=>f.key);
 assert.ok(homeFields.includes('home.video.url'));assert.ok(homeFields.includes('home.video.poster'));assert.ok(!homeFields.includes('home.HomePage.copy.12'));

});

test('CMS browser CORS preflight allows PUT and authorization only for configured origins',async()=>{
 const origin=corsOrigins[0];
 assert.ok(origin,'Configure a test CORS origin');
 const headers={origin,'access-control-request-method':'PUT','access-control-request-headers':'authorization,content-type'};
 const preflight=await app.inject({method:'OPTIONS',url:path,headers});
 assert.equal(preflight.statusCode,204,preflight.body);
 assert.equal(preflight.headers['access-control-allow-origin'],origin);
 const methods=String(preflight.headers['access-control-allow-methods']).toUpperCase().split(',').map(v=>v.trim());
 for(const method of ['GET','POST','PUT','PATCH','DELETE'])assert.ok(methods.includes(method),method+' must be allowed');
 const allowed=String(preflight.headers['access-control-allow-headers']).toLowerCase().split(',').map(v=>v.trim());
 assert.ok(allowed.includes('authorization'));
 assert.ok(allowed.includes('content-type'));
 const denied=await app.inject({method:'OPTIONS',url:path,headers:{...headers,origin:'https://untrusted-cms-test.invalid'}});
 assert.equal(denied.headers['access-control-allow-origin'],undefined);
 const unauthorized=await app.inject({method:'PUT',url:path,headers:{origin,'content-type':'application/json'},payload:{revision:0,action:'save',values:{}}});
 assert.equal(unauthorized.statusCode,401);
 assert.equal(unauthorized.headers['access-control-allow-origin'],origin);
});

test('homepage video and optional poster can be saved privately, published and reset',async()=>{
 const videoKey='home.video.url',posterKey='home.video.poster';
 const initial=await request('GET',path);assert.equal(initial.statusCode,200,initial.body);
 const data=initial.json().data;
 const fields=data.fields.filter((f:any)=>f.group==='Homepage video');
 assert.equal(fields.length,2);
 assert.ok(fields.every((f:any)=>f.kind==='media'));
 const readPublic=async()=>(await request('GET',publicPath,undefined,'')).json().data;
 const original=await readPublic();
 const video='https://example.invalid/test-video.mp4',poster='https://example.invalid/test-poster.webp';
 const invalid=await request('PUT',path,{revision:data.revision,action:'save',values:{...data.draft,[videoKey]:'javascript:alert(1)'}});
 assert.equal(invalid.statusCode,400);
 const save=await request('PUT',path,{revision:data.revision,action:'save',values:{...data.draft,[videoKey]:video,[posterKey]:poster}});
 assert.equal(save.statusCode,200,save.body);assert.equal(save.json().data.hasDraft,true);
 assert.equal((await readPublic())[videoKey],original[videoKey]);
 assert.equal((await readPublic())[posterKey],original[posterKey]);
 const publish=await request('PUT',path,{revision:save.json().data.revision,action:'publish',values:save.json().data.draft});
 assert.equal(publish.statusCode,200,publish.body);
 const published=await readPublic();assert.equal(published[videoKey],video);assert.equal(published[posterKey],poster);
 const reset=await request('PUT',path,{revision:publish.json().data.revision,action:'publish',values:{...publish.json().data.draft,[videoKey]:fields.find((f:any)=>f.key===videoKey).defaultValue,[posterKey]:fields.find((f:any)=>f.key===posterKey).defaultValue}});
 assert.equal(reset.statusCode,200,reset.body);
 assert.equal(reset.json().data.published[videoKey],'/media/kandyads-concept-showreel.webm');
 assert.equal(reset.json().data.published[posterKey],'');
 assert.equal((await readPublic())[videoKey],undefined);
 assert.equal((await readPublic())[posterKey],undefined);
});
