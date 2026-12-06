import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const source=read('../../backend/src/modules/website-content/catalog.ts');
const catalog=JSON.parse(source.slice('export const catalog = '.length,-' as const;\n'.length));
test('all seven page catalogs have unique content keys and original defaults',()=>{
 assert.deepEqual([...new Set(catalog.map(f=>f.page))].sort(),['about','contact','home','industries','process','projects','services']);
 assert.equal(new Set(catalog.map(f=>f.key)).size,catalog.length);
 assert.ok(catalog.every(f=>f.group&&typeof f.defaultValue==='string'));
});
test('every literal page CMS key has a catalog entry',()=>{
 const keys=new Set(catalog.map(f=>f.key));
 for(const name of ['HomePage','AboutPage','ServicesPage','ServiceDetailPage','ProjectsPage','IndustriesPage','ProcessPage','ContactPage']){
  const s=read('../src/pages/'+name+'.jsx');
  assert.ok(s.includes('useCms()'));
  for(const m of s.matchAll(/cms\("([^"]+)"/g))assert.ok(keys.has(m[1]),'Unknown content key '+m[1]);
 }
});
test('public provider reads published content without requiring admin authentication and retains defaults',()=>{
 const s=read('../src/data/website-content.jsx');
 assert.ok(s.includes('/public/website-content'));
 assert.ok(s.includes('return fallback'));
 assert.ok(s.includes('AbortController'));
 assert.ok(!s.includes('Authorization'));
});
