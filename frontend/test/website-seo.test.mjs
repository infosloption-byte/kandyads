import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {routeInfo,allRoutes,metadata,structuredData,renderDocument,sitemap,robots,llms,absoluteImage} from '../src/data/seo-model.js';
import {siteResponse} from '../server/seo-response.js';
const template=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const path='/services/new-sign';
const item={slug:'new-sign',title:'New sign',desc:'Custom signboards',seoTitle:'Custom signs | Kandy Ads',seoDescription:'A custom description.',ogTitle:'Social title',ogDescription:'Social description',seoImage:'/api/v1/public/website-media/5f54c760-fab8-40ef-905c-83af2f153960',seoIndex:'index'};
const content={'services.collection.services':JSON.stringify([item]),'projects.collection.projects':'[]','seo.contact.index':'noindex'};
test('default pages and detail routes have unique titles and canonical URLs',()=>{
 const routes=allRoutes();assert.equal(routes.length,33);assert.equal(new Set(routes.map(r=>r.title)).size,routes.length);assert.equal(new Set(routes.map(r=>r.canonical)).size,routes.length);
 assert.equal(routeInfo('/services/signage/?utm_source=test').canonical,'https://kandyads.lk/services/signage');
 assert.equal(routeInfo('/not-found').index,false);
});
test('published collections drive SEO, sitemap and llms with removed and noindex routes excluded',()=>{
 const info=routeInfo(path,content,'https://api.kandyads.lk/api/v1');
 assert.equal(info.title,item.seoTitle);assert.equal(info.description,item.seoDescription);assert.equal(info.ogTitle,item.ogTitle);
 assert.equal(info.image,'https://api.kandyads.lk'+item.seoImage);
 assert.equal(routeInfo('/services/signage',content).exists,false);
 for(const document of [sitemap(content),llms(content)]){
  assert.ok(document.includes('https://kandyads.lk'+path));assert.ok(!document.includes('https://kandyads.lk/services/signage'));assert.ok(!document.includes('https://kandyads.lk/projects/casting-signs'));
 }
 assert.ok(!sitemap(content).includes('/contact</loc>'));
 assert.ok(!sitemap({...content,'services.collection.services':JSON.stringify([{...item,seoIndex:'noindex'}])}).includes(path));
});
test('server metadata and JSON-LD safely escape editable strings and preserve a single title',()=>{
 const html=renderDocument(template,'/',{'seo.home.title':'</title><script>alert(1)</script>','home.HomePage.copy.04':'</script><script>alert(2)</script>'}).html;
 assert.equal((html.match(/<title>/g)||[]).length,1);
 assert.ok(html.includes('&lt;/title&gt;'));assert.ok(!html.includes('<script>alert(1)</script>'));assert.ok(!html.includes('<script>alert(2)</script>'));
 assert.ok(html.includes('id="ka-initial-content"'));assert.ok(html.includes('href="/services/signage"'));
 const graph=structuredData(routeInfo(path,content),content)['@graph'];
 assert.ok(graph.some(x=>x['@type']==='LocalBusiness'));assert.ok(graph.some(x=>x['@type']==='Service'));assert.ok(graph.some(x=>x['@type']==='BreadcrumbList'));
 assert.ok(metadata(routeInfo('/contact',content)).includes('noindex, follow'));
 assert.equal(absoluteImage('javascript:alert(1)',''), 'https://kandyads.lk/brand/kandy-ads-logo-horizontal.png');
});
test('server response exposes crawl files and real 404 status with default content',async()=>{
 const render=async()=>template;
 const home=await siteResponse('/','',render);assert.equal(home.status,200);assert.ok(home.body.includes('og:title'));
 const missing=await siteResponse('/projects/removed','',render);assert.equal(missing.status,404);assert.equal(missing.headers['X-Robots-Tag'],'noindex, follow');
 assert.ok((await siteResponse('/sitemap.xml','',render)).headers['Content-Type'].includes('xml'));
 assert.ok((await siteResponse('/robots.txt','',render)).body.includes('Sitemap: https://kandyads.lk/sitemap.xml'));
 assert.ok((await siteResponse('/llms.txt','',render)).body.startsWith('# Kandy Ads'));
 assert.equal((await siteResponse('/','',render,true)).headers['X-Robots-Tag'],'noindex, nofollow');
});
test('failed CMS fetch does not serve an incomplete sitemap as successful',async()=>{
 const old=globalThis.fetch;globalThis.fetch=async()=>{throw Error('offline')};
 try{
  assert.equal((await siteResponse('/sitemap.xml','https://example.invalid/api/v1',async()=>template)).status,503);
  assert.equal((await siteResponse('/services/unknown','https://example.invalid/api/v1',async()=>template)).status,503);
  assert.equal((await siteResponse('/','https://example.invalid/api/v1',async()=>template)).status,200);
 }finally{globalThis.fetch=old}
});
