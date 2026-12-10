import {createHash} from 'node:crypto';
import {isIP} from 'node:net';
import type {FastifyRequest} from 'fastify';

// Railway overwrites X-Real-IP at the HTTPS ingress. Enable this only in an
// environment with trusted private workloads and no alternate untrusted ingress.
export function clientAddress(request:FastifyRequest){
 const ip=request.headers['x-real-ip'];
 if(process.env.RAILWAY_SERVICE_ID&&typeof ip==='string'&&isIP(ip))return ip;
 return request.raw.socket.remoteAddress||'unknown';
}
type Bucket={count:number;expires:number};
export function createLoginLimiter(now=Date.now){
 const windowMs=15*60*1000;
 const buckets=new Map<string,Bucket>();
 let active=0;
 let lastSweep=0;
 const accountKey=(email:string)=>'account:'+createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
 function take(ip:string,email:string){
  const time=now();
  if(time-lastSweep>=60000||buckets.size>=10000){
   for(const [key,value] of buckets)if(value.expires<=time)buckets.delete(key);
   lastSweep=time;
  }
  const keys=[['ip:'+ip,30],[accountKey(email),8]] as const;
  let wait=0;
  for(const [key,limit] of keys){const b=buckets.get(key);if(b&&b.expires>time&&b.count>=limit)wait=Math.max(wait,Math.ceil((b.expires-time)/1000));}
  if(wait)return {allowed:false as const,retryAfter:wait};
  if(active>=2||buckets.size>=10000)return {allowed:false as const,retryAfter:active>=2?2:60};
  for(const [key] of keys){
   const old=buckets.get(key);
   buckets.set(key,old&&old.expires>time?{...old,count:old.count+1}:{count:1,expires:time+windowMs});
  }
  active++;
  let released=false;
  return {allowed:true as const,release(success=false){if(released)return;released=true;active--;if(success)buckets.delete(accountKey(email));}};
 }
 return {take};
}
