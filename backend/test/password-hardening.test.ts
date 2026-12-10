import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createPasswordHash,verifyPassword,needsPasswordUpgrade} from '../src/modules/auth/password.js';
import {createLoginLimiter} from '../src/modules/auth/login-limit.js';
test('scrypt hashes verify, use random salts, and retain legacy verification',async()=>{
 const password='test-only-password';
 const a=createPasswordHash(password),b=createPasswordHash(password);
 assert.match(a,/^scrypt-v1\$/);assert.notEqual(a,b);
 assert.equal(await verifyPassword(password,a),true);
 assert.equal(await verifyPassword('wrong',a),false);
 const salt='ab'.repeat(16),old=salt+'$'+createHash('sha256').update(salt+':'+password).digest('hex');
 assert.equal(needsPasswordUpgrade(old),true);assert.equal(needsPasswordUpgrade(a),false);
 assert.equal(await verifyPassword(password,old),true);
 assert.equal(await verifyPassword('wrong',old),false);
 assert.equal(await verifyPassword(password,'invalid'),false);
});
test('authentication attempts are bounded, normalized and expire',()=>{
 let time=1000000;
 const limiter=createLoginLimiter(()=>time);
 const first=limiter.take('1','a@example.test'),second=limiter.take('2','b@example.test');
 assert.ok(first.allowed&&second.allowed);
 assert.equal(limiter.take('3','c@example.test').allowed,false);
 if(first.allowed)first.release();if(second.allowed)second.release();
 for(let i=0;i<7;i++){const a=limiter.take('ip'+i,'A@EXAMPLE.TEST');assert.ok(a.allowed);if(a.allowed)a.release();}
 assert.equal(limiter.take('new-ip','a@example.test').allowed,false);
 time+=15*60*1000+1;
 const fresh=limiter.take('new-ip','a@example.test');assert.ok(fresh.allowed);if(fresh.allowed)fresh.release(true);
 for(let i=0;i<30;i++){const a=limiter.take('shared-ip','user'+i+'@example.test');assert.ok(a.allowed);if(a.allowed)a.release(true);}
 assert.equal(limiter.take('shared-ip','different@example.test').allowed,false);
});
