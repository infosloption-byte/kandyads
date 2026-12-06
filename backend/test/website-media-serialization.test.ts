import assert from 'node:assert/strict';
import test from 'node:test';
import {mediaView,VIDEO_LIMIT} from '../src/modules/website-media/media-format.js';

test('raw MySQL BigInt media metadata can be returned as JSON',()=>{
 const date=new Date('2026-12-06T00:00:00Z');
 const row={id:'test-id',name:'showreel.mp4',mimeType:'video/mp4' as const,sizeBytes:BigInt(VIDEO_LIMIT),archived:0n,createdAt:date,updatedAt:date};
 const data=JSON.parse(JSON.stringify(mediaView(row)));
 assert.equal(data.sizeBytes,VIDEO_LIMIT);
 assert.equal(data.archived,false);
 assert.equal(data.url,'/api/v1/public/website-media/test-id');
 assert.equal(data.createdAt,date.toISOString());
 assert.equal(mediaView({...row,archived:1n}).archived,true);
 assert.equal(mediaView({...row,sizeBytes:42,archived:false}).sizeBytes,42);
});
