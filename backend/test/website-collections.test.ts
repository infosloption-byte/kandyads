import test from 'node:test';
import assert from 'node:assert/strict';
import {specs,collectionKey,effectiveCollection,parseCollection,collectionMedia} from '../src/modules/website-content/collections.js';
test('defaults and legacy overrides carry forward with stable identifiers',()=>{
 for(const [name,spec] of Object.entries(specs)){const key=collectionKey(name);const items=parseCollection(key,effectiveCollection(name,{}));assert.equal(items.length,spec.items.length);assert.equal(new Set(items.map(x=>x.slug)).size,items.length);}
 const services=JSON.parse(effectiveCollection('services',{'services.items.signage.title':'Updated signage'}));
 assert.equal(services[0].slug,'signage');assert.equal(services[0].title,'Updated signage');
 assert.equal(effectiveCollection('services',{'services.collection.services':'[]','services.items.signage.title':'Old title'}),'[]');
});
test('collection adds, edits, removes, reorders and validates routes and media',()=>{
 const key=collectionKey('services'),original=specs.services.items;
 const next=[{...original[1],title:'Changed'},...original.slice(2),{...original[0],slug:'new-service',title:'New service',image:'/api/v1/public/website-media/5f54c760-fab8-40ef-905c-83af2f153960'}];
 assert.deepEqual(parseCollection(key,JSON.stringify(next)).map(v=>v.slug),next.map(v=>v.slug));
 assert.equal(collectionMedia(key,JSON.stringify(next)).at(-1),next.at(-1)?.image);
 assert.throws(()=>parseCollection(key,JSON.stringify([next[0],next[0]])));
 assert.throws(()=>parseCollection(key,JSON.stringify([{...next[0],image:'javascript:alert(1)'}])));
 assert.throws(()=>parseCollection(collectionKey('slides'),JSON.stringify([{...specs.slides.items[0],href:'https://example.com'}])));
});
