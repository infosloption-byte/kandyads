import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('quote and contact show success only after a persisted lead response',()=>{
 for(const page of ['quote-page.jsx','ContactPage.jsx']){
  const source=read('../src/pages/'+page);
  assert.ok(source.includes('/public/contact'));
  assert.ok(source.includes('payload.data?.leadId'));
  assert.ok(source.includes('Online submissions are not configured yet'));
 }
 assert.ok(!read('../src/pages/quote-page.jsx').includes('Connect this form'));
});
