import assert from 'node:assert/strict';
import test from 'node:test';
import {specs,collectionKey,parseCollection,effectiveCollection,collectionMedia} from '../src/modules/website-content/collections.js';
import {seoFields} from '../src/modules/website-content/seo-fields.js';
test('SEO configuration covers the eight public pages and stays separate from content',()=>{
 assert.equal(seoFields.length,48);assert.equal(new Set(seoFields.map(f=>f.key)).size,48);
 assert.ok(seoFields.every(f=>f.page==='seo'));assert.ok(seoFields.some(f=>f.key==='seo.process.title'));
});
test('previously saved service and project entries receive optional SEO defaults',()=>{
 for(const name of ['services','projects']){
  const old=Object.fromEntries(Object.entries(specs[name].items[0]).filter(([k])=>!k.startsWith('seo')&&!k.startsWith('og')));
  const key=collectionKey(name);
  const result=JSON.parse(effectiveCollection(name,{[key]:JSON.stringify([old])}))[0];
  assert.equal(result.slug,old.slug);assert.equal(result.seoIndex,'index');assert.equal(result.seoTitle,'');
  const updated={...result,seoTitle:'SEO title',seoImage:'/api/v1/public/website-media/5f54c760-fab8-40ef-905c-83af2f153960'};
  assert.equal(parseCollection(key,JSON.stringify([updated]))[0].seoTitle,'SEO title');
  assert.ok(collectionMedia(key,JSON.stringify([updated])).includes(updated.seoImage));
  assert.throws(()=>parseCollection(key,JSON.stringify([{...updated,seoIndex:'invalid'}])));
  assert.throws(()=>parseCollection(key,JSON.stringify([{...updated,seoTitle:'x'.repeat(121)}])));
  assert.throws(()=>parseCollection(key,JSON.stringify([{...updated,seoImage:'javascript:alert(1)'}])));
 }
});
