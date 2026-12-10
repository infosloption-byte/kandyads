// Each file uses the existing binary upload API. Do not send a whole batch as
// one body or run unbounded concurrent video uploads.
export const MAX_BATCH_FILES=50;
export async function uploadMediaBatch(files,{validate,upload,onUpdate=()=>{},isActive=()=>true}){
 const entries=Array.from(files).map((file,index)=>({index,name:file.name,status:'queued',message:''}));
 if(entries.length>MAX_BATCH_FILES)throw new Error('Select up to '+MAX_BATCH_FILES+' files per batch.');
 const update=(index,patch)=>{entries[index]={...entries[index],...patch};onUpdate(entries.map(row=>({...row})));};
 onUpdate(entries.map(row=>({...row})));
 for(const [index,file] of Array.from(files).entries()){
  if(!isActive())break;
  const invalid=validate(file);
  if(invalid){update(index,{status:'skipped',message:invalid});continue;}
  update(index,{status:'uploading'});
  try{
   const response=await upload(file);
   if(!response?.data?.url)throw new Error('Upload response did not confirm a media reference.');
   update(index,{status:'uploaded',message:'',url:response.data.url});
  }catch(error){update(index,{status:'failed',message:error?.message||'Upload failed.'});}
 }
 return entries;
}
