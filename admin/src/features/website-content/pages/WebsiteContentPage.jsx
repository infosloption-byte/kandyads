import React, {useEffect,useMemo,useState} from 'react';
import { Globe, Save, Send, RefreshCw, Search } from 'lucide-react';
import { api } from '../../../api';
import './website-content.css';
const pages=[['home','Home'],['about','About'],['services','Services'],['projects','Projects'],['industries','Industries'],['process','Process'],['contact','Contact']];
function Field({field,value,onChange,disabled}){
 const label=field.label;
 const props={value:value??'',onChange:event=>onChange(event.target.value),disabled,maxLength:field.kind==='text'?5000:2048};
 const long=field.kind==='text'&&(field.defaultValue.length>100);
 return <label className="cms-field"><span>{label}</span>{long?<textarea {...props} rows={3}/>:<input {...props} type={field.kind==='email'?'email':'text'} placeholder={field.kind==='media'?'HTTPS URL or leave blank for original asset':''}/>}
 {field.kind==='media'&&<small>Use a direct HTTPS media URL or a path on the public website. Blank uses the original asset.</small>}
 {value!==field.defaultValue&&<button className="cms-reset-field" type="button" disabled={disabled} onClick={()=>onChange(field.defaultValue)}>Restore original field</button>}
 </label>;
}
export default function WebsiteContentPage(){
 const [page,setPage]=useState('home');
 const [record,setRecord]=useState(null);
 const [values,setValues]=useState({});
 const [query,setQuery]=useState('');
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [reload,setReload]=useState(0);
 const dirty=record&&JSON.stringify(values)!==JSON.stringify(record.draft);
 useEffect(()=>{
  let canceled=false;setLoading(true);setRecord(null);setError('');setNotice('');
  api.getWebsiteContent(page).then(result=>{if(canceled)return;setRecord(result.data);setValues(result.data.draft)}).catch(e=>{if(!canceled)setError(e.message)}).finally(()=>{if(!canceled)setLoading(false)});
  return()=>{canceled=true};
 },[page,reload]);
 useEffect(()=>{if(!dirty)return;const handler=e=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',handler);return()=>window.removeEventListener('beforeunload',handler)},[dirty]);
 const visible=useMemo(()=>record?.fields.filter(field=>!query.trim()||[field.label,field.key,values[field.key]].some(v=>String(v||'').toLowerCase().includes(query.toLowerCase())))||[],[record,query,values]);
 const grouped=useMemo(()=>{const map=new Map();for(const field of visible){const name=field.group||'Page content';if(!map.has(name))map.set(name,[]);map.get(name).push(field)}return [...map]},[visible]);
 const select=next=>{if(next===page)return;if(dirty&&!window.confirm('Discard unsaved edits?'))return;setQuery('');setPage(next)};
 const refresh=()=>{if(dirty&&!window.confirm('Discard unsaved edits and reload?'))return;setReload(v=>v+1)};
 const save=async action=>{
  if(!record||busy)return;
  if(action==='publish'&&!window.confirm('Publish these changes to the public website?'))return;
  setBusy(true);setError('');setNotice('');
  try{const response=await api.saveWebsiteContent(page,{action,revision:record.revision,values});setRecord(response.data);setValues(response.data.draft);setNotice(action==='publish'?'Content published. Refresh the public website to see the changes.':'Draft saved. Public content is unchanged.')}
  catch(e){setError(e.message)}finally{setBusy(false)}
 };
 return <div className="settings-page website-cms">
  <div className="page-head"><div><p className="eyebrow">ADMINISTRATION</p><h1>Website Management</h1><p>Edit public content without changing the website design. Save a draft before publishing, or publish your current edits directly.</p></div></div>
  <div className="cms-tabs" aria-label="Website pages">{pages.map(([key,label])=><button key={key} type="button" aria-pressed={page===key} className={page===key?'active':''} disabled={busy} onClick={()=>select(key)}>{label}</button>)}</div>
  {error&&<div role="alert" className="cms-notice cms-error">{error}</div>}
  {notice&&<div role="status" className="cms-notice">{notice}</div>}
  <section className="panel cms-panel"><div className="cms-toolbar"><div><h2><Globe size={20}/> {pages.find(([key])=>key===page)?.[1]}</h2><p>{record?(dirty?'Unsaved edits':record.hasDraft?'Unpublished draft':record.publishedAt?'Published':'Using original content'):'Content editor'}</p></div><button className="secondary" type="button" disabled={busy||loading} onClick={refresh}><RefreshCw size={15}/> Reload</button></div>
  {loading?<p>Loading content…</p>:record?<><div className="cms-search"><Search size={16}/><input aria-label="Search content fields" placeholder="Find a heading, description or image…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
  <div className="cms-groups">{grouped.map(([name,fields])=><details key={page+name} className="cms-group" open><summary>{name} <span>{fields.length} fields</span></summary><div className="cms-fields">{fields.map(field=><Field key={field.key} field={field} value={values[field.key]} disabled={busy} onChange={value=>setValues(v=>({...v,[field.key]:value}))}/>)}</div></details>)}</div>{!visible.length&&<p>No matching fields.</p>}
  <div className="cms-actions"><button type="button" className="secondary" disabled={busy} onClick={()=>{if(window.confirm('Restore the original content in this editor? Save or publish to apply.'))setValues(Object.fromEntries(record.fields.map(f=>[f.key,f.defaultValue])))}}>Restore defaults</button><button type="button" className="secondary" disabled={busy||!dirty} onClick={()=>save('save')}><Save size={15}/> Save draft</button><button type="button" className="primary" disabled={busy||(!dirty&&!record.hasDraft)} onClick={()=>save('publish')}><Send size={15}/> {busy?'Saving…':'Publish changes'}</button></div></>:<p>Unable to load the content editor. Reload after checking the API and database migration.</p>}
  </section>
 </div>;
}
