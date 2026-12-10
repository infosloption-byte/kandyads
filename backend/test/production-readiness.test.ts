import test from 'node:test';
import assert from 'node:assert/strict';
import {withinVolume} from '../src/lib/production-readiness.js';
import {resolve} from 'node:path';
test('media directory must be a child of the persistent mount',()=>{
 const mount=resolve('test-volume');
 assert.equal(withinVolume(resolve(mount,'website-media'),mount),true);
 assert.equal(withinVolume(mount,mount),false);
 assert.equal(withinVolume(resolve(mount,'..','other'),mount),false);
 assert.equal(withinVolume(mount+'-other',mount),false);
});
