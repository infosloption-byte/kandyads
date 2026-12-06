import React,{useEffect,useState} from 'react';
import {Image, Film, Upload, Search, Archive, RotateCcw, Pencil, Link2, X} from 'lucide-react';
import {api} from '../../api';
import {mediaUrl,fileError,formatSize,IMAGE_TYPES,VIDEO_TYPES} from './media-utils';
import './media-library.css';

export function MediaLibrary({kind:initialKind='all',onSelect}){
 const [kind,setKind]=useState(initialKind),[query,setQuery]=useState(''),[archived,setArchived]=useState(false),[page,setPage]=useState(1),[items,setItems]=useState([]),[more,setMore]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[revision,setRevision]=useState(0),[rename,setRename]=useState(null),[name,setName]=useState('');
 useEffect(()=>{
  let current=true;setLoading(true);setError('');
  api.listWebsiteMedia({kind,q:query,archived:String(archived),page}).then(r=>{if(current){setItems(r.data||[]);setMore(Boolean(r.hasMore))}}).catch(e=>{if(current){setError(e.message);setItems([]);setMore(false)}}).finally(()=>{if(current)setLoading(false)});
  return()=>{current=false};
 },[kind,query,archived,page,revision]);
 const mounted=React.useRef(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 const reload=()=>setRevision(v=>v+1);
 const upload=async event=>{
  const file=event.target.files?.[0];event.target.value='';if(!file)return;
  const invalid=fileError(file,initialKind==='all'?kind:initialKind);if(invalid){setError(invalid);return}
  setBusy(true);setError('');setNotice('');
  try{const r=await api.uploadWebsiteMedia(file);if(!mounted.current)return;setArchived(false);setQuery('');setPage(1);reload();setNotice('File uploaded. '+(onSelect?'Selected in the editor. Save or publish the page to apply.':'Ready to use in Website Management.'));if(onSelect)onSelect(r.data.url)}
  catch(e){setError(e.message)}finally{setBusy(false)}
 };
 const update=async(item,patch)=>{
  setBusy(true);setError('');setNotice('');
  try{await api.updateWebsiteMedia(item.id,patch);setRename(null);reload();setNotice(patch.archived===true?'Archived. Existing website references still work.':patch.archived===false?'Media restored.':'Name updated.')}
  catch(e){setError(e.message)}finally{setBusy(false)}
 };
 const copy=async item=>{try{await navigator.clipboard.writeText(item.url);setNotice('Media reference copied. Paste it into a website media field.')}catch{setError('Unable to copy. Select the media reference manually.')}};
 const accept=(initialKind==='all'?(kind==='image'?IMAGE_TYPES:kind==='video'?VIDEO_TYPES:[...IMAGE_TYPES,...VIDEO_TYPES]):initialKind==='image'?IMAGE_TYPES:VIDEO_TYPES).join(',');
 return <div className="website-media-library">
  <div className="media-toolbar"><div className="media-search"><Search size={16}/><input aria-label="Search media" placeholder="Search file names…" value={query} disabled={busy} onChange={e=>{setQuery(e.target.value);setPage(1)}}/></div>
  {initialKind==='all'&&<select aria-label="Media type" value={kind} disabled={busy} onChange={e=>{setKind(e.target.value);setPage(1)}}><option value="all">All media</option><option value="image">Images</option><option value="video">Videos</option></select>}
  {!onSelect&&<select aria-label="Media status" value={String(archived)} disabled={busy} onChange={e=>{setArchived(e.target.value==='true');setPage(1)}}><option value="false">Active</option><option value="true">Archived</option></select>}
  <label className={'media-upload primary'+(busy?' is-busy':'')}><Upload size={16}/>{busy?'Working…':'Upload file'}<input type="file" accept={accept} disabled={busy} onChange={upload}/></label></div>
  <p className="media-note">JPG, PNG, WebP (8 MB); MP4, WebM (50 MB). Uploads are public media files; never upload confidential documents. Archiving keeps existing website links working.</p>
  {error&&<div role="alert" className="cms-notice cms-error">{error}</div>}{notice&&<div role="status" className="cms-notice">{notice}</div>}
  {loading?<p>Loading media…</p>:items.length?<div className="media-grid">{items.map(item=><article className="media-card" key={item.id}>
   <div className="media-preview">{item.mimeType.startsWith('image/')?<img src={mediaUrl(item.url)} alt={item.name} loading="lazy"/>:<video src={mediaUrl(item.url)} controls playsInline preload="metadata" aria-label={item.name}/>}</div>
   <div className="media-info"><strong title={item.name}>{item.name}</strong><small>{item.mimeType.startsWith('image/')?<Image size={13}/>:<Film size={13}/>} {formatSize(item.sizeBytes)} · {item.mimeType.split('/')[1].toUpperCase()}</small>
   {onSelect?<button type="button" className="primary" disabled={busy} onClick={()=>onSelect(item.url)}>Use this file</button>:<>
    <input className="media-reference" aria-label={'Reference for '+item.name} value={item.url} readOnly onFocus={e=>e.target.select()}/>
    {rename===item.id?<form onSubmit={e=>{e.preventDefault();if(name.trim())update(item,{name:name.trim()})}}><input aria-label="New file name" value={name} maxLength={200} required onChange={e=>setName(e.target.value)} disabled={busy}/><div className="media-card-actions"><button className="primary" disabled={busy}>Save name</button><button type="button" className="secondary" onClick={()=>setRename(null)} disabled={busy}>Cancel</button></div></form>:<div className="media-card-actions"><button className="secondary" type="button" disabled={busy} onClick={()=>copy(item)}><Link2 size={14}/> Copy</button><button className="secondary" type="button" disabled={busy} onClick={()=>{setRename(item.id);setName(item.name)}}><Pencil size={14}/> Rename</button><button className="secondary" type="button" disabled={busy} onClick={()=>{if(item.archived||window.confirm('Archive this file? Existing website references will keep working.'))update(item,{archived:!item.archived})}}>{item.archived?<RotateCcw size={14}/>:<Archive size={14}/>} {item.archived?'Restore':'Archive'}</button></div>}
   </>}</div>
  </article>)}</div>:<div className="media-empty">No matching files. Upload an image or video to get started.</div>}
  <div className="media-pagination"><button type="button" className="secondary" disabled={page===1||loading||busy} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page}</span><button type="button" className="secondary" disabled={!more||loading||busy} onClick={()=>setPage(p=>p+1)}>Next</button></div>
 </div>;
}
export function MediaPicker({kind,onSelect,onClose}){
 // Native modal provides focus containment, Escape and focus restoration.
 const ref=React.useRef(null);
 useEffect(()=>{const dialog=ref.current;dialog.showModal();return()=>{if(dialog.open)dialog.close()}},[]);
 return <dialog ref={ref} className="media-dialog" onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="media-picker-heading">
  <div className="media-dialog-heading"><h2 id="media-picker-heading">Choose {kind==='video'?'a video':'an image'}</h2><button type="button" className="secondary" aria-label="Close media picker" onClick={onClose}><X size={18}/></button></div>
  <MediaLibrary kind={kind} onSelect={url=>{onSelect(url);onClose()}}/>
 </dialog>;
}
