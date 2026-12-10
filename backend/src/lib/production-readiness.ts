import {mkdir,realpath,writeFile,unlink} from 'node:fs/promises';
import {resolve,relative,isAbsolute,join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {env} from '../config/env.js';
import {prisma} from './prisma.js';

export function withinVolume(directory:string,mount:string){
 const rel=relative(resolve(mount),resolve(directory));
 return rel!==''&&rel!=='..'&&!rel.startsWith('../')&&!rel.startsWith('..\\')&&!isAbsolute(rel);
}
export async function verifyMediaStorage(){
 const directory=resolve(env.WEBSITE_MEDIA_DIR);
 if(process.env.RAILWAY_SERVICE_ID){
  const mount=process.env.RAILWAY_VOLUME_MOUNT_PATH;
  if(!mount||!withinVolume(directory,mount))throw Error('Railway media storage must be inside an attached persistent volume');
  // Resolve symlinks after creation, so a misconfigured path cannot escape the volume.
  await mkdir(directory,{recursive:true});
  if(!withinVolume(await realpath(directory),await realpath(mount)))throw Error('Media storage resolves outside the Railway volume');
 }else await mkdir(directory,{recursive:true});
 const probe=join(directory,'.ready-'+randomUUID());
 await writeFile(probe,'ready',{flag:'wx',mode:0o600});
 await unlink(probe);
}
export async function verifyDatabase(){
 await prisma.$queryRaw`SELECT 1`;
 await prisma.$queryRaw`SELECT page FROM WebsiteContent LIMIT 1`;
 await prisma.$queryRaw`SELECT id FROM WebsiteMedia LIMIT 1`;
 await prisma.$queryRaw`SELECT id FROM WorkflowTransition LIMIT 1`;
}
