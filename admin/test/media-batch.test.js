import test from 'node:test';
import assert from 'node:assert/strict';
import {uploadMediaBatch,MAX_BATCH_FILES} from '../src/features/website-content/media-batch.js';
test('mixed batch uploads sequentially and isolates failures',async()=>{
 const files=['one.jpg','bad.exe','network.mp4','two.webp'].map(name=>({name}));
 let active=0;const calls=[],snapshots=[];
 const results=await uploadMediaBatch(files,{validate:f=>f.name.endsWith('.exe')?'Unsupported type':'',upload:async f=>{assert.equal(active,0);active++;calls.push(f.name);try{if(f.name==='network.mp4')throw Error('Connection lost');return {data:{url:'/media/'+f.name}}}finally{active--}},onUpdate:r=>snapshots.push(r)});
 assert.deepEqual(calls,['one.jpg','network.mp4','two.webp']);
 assert.deepEqual(results.map(r=>r.status),['uploaded','skipped','failed','uploaded']);
 assert.equal(results[2].message,'Connection lost');assert.equal(snapshots[0][0].status,'queued');assert.equal(snapshots.at(-1)[3].status,'uploaded');
});
test('unconfirmed server response is not a success',async()=>{
 const result=await uploadMediaBatch([{name:'a.png'}],{validate:()=>'',upload:async()=>({data:{}})});
 assert.equal(result[0].status,'failed');
});
test('leaving the page stops starting further uploads',async()=>{
 let active=true,calls=0;
 const result=await uploadMediaBatch([{name:'a.png'},{name:'b.png'}],{validate:()=>'',upload:async()=>{calls++;active=false;return {data:{url:'/a'}}},isActive:()=>active});
 assert.equal(calls,1);assert.equal(result[1].status,'queued');
});
test('oversized batch is rejected without uploading anything',async()=>{
 let calls=0;
 await assert.rejects(uploadMediaBatch(Array.from({length:MAX_BATCH_FILES+1},()=>({name:'x'})),{validate:()=>'',upload:async()=>{calls++}}),/up to/);
 assert.equal(calls,0);
});
