import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveWebsiteMedia} from '../src/data/media-url.js';
const path='/api/v1/public/website-media/5f54c760-fab8-40ef-905c-83af2f153960';
test('managed media references resolve against the configured API in both environments',()=>{
 assert.equal(resolveWebsiteMedia(path,'http://localhost:4000/api/v1'), 'http://localhost:4000'+path);
 assert.equal(resolveWebsiteMedia(path,'https://api.kandyads.lk/api/v1/'), 'https://api.kandyads.lk'+path);
 assert.equal(resolveWebsiteMedia('/media/kandyads-concept-showreel.webm','https://api.kandyads.lk/api/v1'),'/media/kandyads-concept-showreel.webm');
 assert.equal(resolveWebsiteMedia('https://example.com/image.png','https://api.kandyads.lk/api/v1'),'https://example.com/image.png');
});
