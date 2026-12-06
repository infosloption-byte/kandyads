const api=(import.meta.env.VITE_API_URL||'http://localhost:4000/api/v1').replace(/\/$/,'');
export function mediaUrl(value){
 if(/^\/api\/v1\/public\/website-media\/[0-9a-f-]{36}$/i.test(value||''))return api+value.slice('/api/v1'.length);
 if(/^https:\/\//i.test(value||''))return value;
 // Other public paths belong to the public frontend, not the admin origin.
 if(/^\/(?!\/)/.test(value||'')){const site=import.meta.env.VITE_PUBLIC_SITE_URL||(import.meta.env.DEV?'http://localhost:5173':'https://kandyads.lk');return site.replace(/\/$/,'')+value;}
 return '';
}
export const IMAGE_TYPES=['image/jpeg','image/png','image/webp'];
export const VIDEO_TYPES=['video/mp4','video/webm'];
export function fileError(file,kind='all'){
 const image=IMAGE_TYPES.includes(file.type),video=VIDEO_TYPES.includes(file.type);
 if(!image&&!video||kind==='image'&&!image||kind==='video'&&!video)return 'Choose a supported image or video format.';
 if(file.size===0||file.size>(image?8:50)*1024*1024)return image?'Images must be no larger than 8 MB.':'Videos must be no larger than 50 MB.';
 if(file.name.length>200)return 'File name must be 200 characters or fewer.';
 return '';
}
export const formatSize=bytes=>bytes>=1024*1024?(bytes/1024/1024).toFixed(1)+' MB':Math.ceil(bytes/1024)+' KB';
