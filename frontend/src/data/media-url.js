// CMS references stay environment-neutral in MySQL.
export function resolveWebsiteMedia(value,api){
 if(typeof value!=='string'||!/^\/api\/v1\/public\/website-media\/[0-9a-f-]{36}$/i.test(value))return value;
 return api?api.replace(/\/$/,'')+value.slice('/api/v1'.length):value;
}
