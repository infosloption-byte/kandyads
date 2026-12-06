export const IMAGE_LIMIT=8*1024*1024;
export const VIDEO_LIMIT=50*1024*1024;
export const mediaTypes=['image/jpeg','image/png','image/webp','video/mp4','video/webm'] as const;
export type MediaType=typeof mediaTypes[number];
export function validMedia(type:MediaType,data:Buffer){
 if(type==='image/jpeg')return data.length>=4&&data[0]===255&&data[1]===216&&data[2]===255&&data[data.length-2]===255&&data[data.length-1]===217;
 if(type==='image/png')return data.length>=33&&data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&data.toString('ascii',12,16)==='IHDR';
 if(type==='image/webp')return data.length>=20&&data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP'&&data.readUInt32LE(4)+8===data.length&&['VP8 ','VP8L','VP8X'].includes(data.toString('ascii',12,16));
 if(type==='video/mp4')return data.length>=16&&data.toString('ascii',4,8)==='ftyp'&&data.readUInt32BE(0)>=16&&data.readUInt32BE(0)<=data.length;
 return data.length>=16&&data.subarray(0,4).equals(Buffer.from([26,69,223,163]))&&data.subarray(0,4096).includes(Buffer.from('webm'));
}
export function byteRange(header:string|undefined,size:number):{start:number;end:number}|null|undefined{
 if(!header)return undefined;
 const m=/^bytes=(\d*)-(\d*)$/.exec(header);
 if(!m||(!m[1]&&!m[2])||size<=0)return null;
 if(!m[1]){const suffix=Number(m[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return null;return {start:Math.max(0,size-suffix),end:size-1};}
 const start=Number(m[1]);const end=m[2]?Number(m[2]):size-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return null;
 return {start,end:Math.min(end,size-1)};
}

// MySQL raw queries can return unsigned integers as BigInt. Only expose
// explicitly selected JSON-safe metadata, regardless of the database driver.
export function mediaView(row:{id:string;name:string;mimeType:MediaType;sizeBytes:number|bigint;archived:boolean|number|bigint;createdAt:Date;updatedAt:Date}){
 return {
  id:row.id,name:row.name,mimeType:row.mimeType,sizeBytes:Number(row.sizeBytes),
  archived:Boolean(row.archived),createdAt:row.createdAt,updatedAt:row.updatedAt,
  url:'/api/v1/public/website-media/'+row.id
 };
}
