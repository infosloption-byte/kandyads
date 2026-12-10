import {createHash,randomBytes,scrypt,scryptSync,timingSafeEqual} from 'node:crypto';
const options={N:32768,r:8,p:3,maxmem:64*1024*1024};
const prefix='scrypt-v1';
const modern=/^scrypt-v1\$([a-f0-9]{32})\$([a-f0-9]{64})$/;
const legacy=/^([a-f0-9]{32})\$([a-f0-9]{64})$/;
const equal=(a:Buffer,b:Buffer)=>a.length===b.length&&timingSafeEqual(a,b);
const derive=(password:string,salt:Buffer)=>new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,32,options,(error,key)=>error?reject(error):resolve(key)));
export function createPasswordHash(password:string){
 const salt=randomBytes(16);return prefix+'$'+salt.toString('hex')+'$'+scryptSync(password,salt,32,options).toString('hex');
}
export async function createPasswordHashAsync(password:string){
 const salt=randomBytes(16);return prefix+'$'+salt.toString('hex')+'$'+(await derive(password,salt)).toString('hex');
}
export const needsPasswordUpgrade=(stored:string)=>legacy.test(stored);
export async function verifyPassword(password:string,stored:string){
 const current=modern.exec(stored);
 if(current)return equal(await derive(password,Buffer.from(current[1],'hex')),Buffer.from(current[2],'hex'));
 // Always perform the expensive KDF on legacy/unknown records as well.
 await derive(password,Buffer.alloc(16));
 const old=legacy.exec(stored);
 if(!old)return false;
 const actual=createHash('sha256').update(old[1]+':'+password).digest();
 return equal(actual,Buffer.from(old[2],'hex'));
}
