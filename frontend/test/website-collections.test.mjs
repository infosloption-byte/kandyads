import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {collectionDefaults} from '../src/data/collection-defaults.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('existing collections are retained with unique stable identifiers',()=>{
 for(const [key,count] of Object.entries({services:6,projects:19,industries:8,slides:3,brands:8})){
  assert.equal(collectionDefaults[key].length,count);
  assert.equal(new Set(collectionDefaults[key].map(item=>item.slug)).size,count);
 }
 const source=read('../../backend/src/modules/website-content/collections.ts');
 const start=source.indexOf('export const specs:Record<string,Spec>=');
 const end=source.indexOf(';\nconst legacy:',start);
 const specs=JSON.parse(source.slice(start+'export const specs:Record<string,Spec>='.length,end));
 for(const [key,value] of Object.entries(specs))assert.deepEqual(value.items,collectionDefaults[key]);
});
test('public details, map and carousel consume the approved content collections',()=>{
 const router=read('../src/pages-router.jsx');
 assert.ok(router.includes('/projects/:slug'));assert.ok(router.includes('/services/:slug'));
 assert.ok(read('../src/pages/ProjectDetailPage.jsx').includes('projects.find'));
 assert.ok(read('../src/pages/ServiceDetailPage.jsx').includes('services.find'));
 assert.ok(read('../src/components/HomeMedia.jsx').includes("useCollection('slides')"));
 assert.ok(read('../src/pages/ContactPage.jsx').includes('encodeURIComponent(contactInfo.addresses[0]'));
});
