import React, {useEffect,useMemo,useState} from 'react';
import { Globe, Save, Send, RefreshCw, Search, ChevronRight } from 'lucide-react';
import { api } from '../../../api';
import { MediaPicker } from '../MediaLibrary';
import { mediaUrl } from '../media-utils';
import './website-content.css';
const contentPages=[['home','Home'],['about','About'],['services','Services'],['projects','Projects'],['industries','Industries'],['process','Process'],['contact','Contact']];
function Field({field,value,onChange,disabled}){
 const [picker,setPicker]=useState(false);
 const label=field.label;
 const props={value:value??'',onChange:event=>onChange(event.target.value),disabled,maxLength:field.kind==='seoTitle'?120:field.kind==='seoDescription'?320:field.kind==='text'?5000:2048};
 const long=field.kind==='seoDescription'||field.kind==='text'&&(field.long||field.defaultValue.length>100);
 if(field.kind==='seoIndex')return <label className="cms-field"><span>{label}</span><select value={value||'index'} disabled={disabled} onChange={e=>onChange(e.target.value)}><option value="index">Allow indexing</option><option value="noindex">Noindex — exclude from sitemap</option></select><small>Search engines may take time to reflect this change.</small></label>;
 if(field.kind==='media'){
  const kind=field.key==='home.video.url'?'video':'image';
  const preview=mediaUrl(value);
  return <div className="cms-media-field"><label className="cms-field"><span>{label}</span><input {...props} type="text" placeholder="Choose from library or enter a direct media URL"/></label>
    {preview&&(kind==='video'?<video key={preview} className="cms-media-current" src={preview} controls playsInline preload="metadata"/>:<img key={preview} className="cms-media-current" src={preview} alt={label} loading="lazy"/>)}
    <div className="cms-media-tools"><button type="button" className="secondary" disabled={disabled} onClick={()=>setPicker(true)}>Choose / upload {kind}</button>{value!==field.defaultValue&&<button type="button" className="cms-reset-field" disabled={disabled} onClick={()=>onChange(field.defaultValue)}>Restore original field</button>}</div>
    <small>Library files are reusable. Save or publish the page to apply the selection.</small>
    {picker&&<MediaPicker kind={kind} onSelect={onChange} onClose={()=>setPicker(false)}/>}
   </div>;
 }
 return <label className="cms-field"><span>{label}</span>{long?<textarea {...props} rows={3}/>:<input {...props} type={field.kind==='email'?'email':'text'} placeholder={field.kind==='media'?'HTTPS URL or leave blank for original asset':''}/>}
 
 {['seoTitle','seoDescription'].includes(field.kind)&&<small>{(value||'').length} characters · Aim for {field.kind==='seoTitle'?'50–60':'140–160'}; blank uses the automatic default.</small>}
 {value!==field.defaultValue&&<button className="cms-reset-field" type="button" disabled={disabled} onClick={()=>onChange(field.defaultValue)}>Restore original field</button>}
 </label>;
}
function CollectionEditor({field,value,onChange,disabled}){
 const items=JSON.parse(value||'[]');
 const [selected,setSelected]=useState('');
 const active=items.find(item=>item.slug===selected)||items[0];
 const index=items.indexOf(active);
 const commit=next=>onChange(JSON.stringify(next));
 const change=(key,v)=>commit(items.map((item,i)=>i===index?{...item,[key]:v}:item));
 const add=()=>{
  const slug=field.key.split('.').at(-1).replace(/s$/,'')+'-'+crypto.randomUUID().slice(0,8);
  const item={slug,...Object.fromEntries(field.collectionFields.map(([k,label,type])=>[k,type==='route'?'/services':type==='seoIndex'?'index':k==='category'?'General':['title','name','label'].includes(k)?'New item':'']))};
  commit([...items,item]);setSelected(slug);
 };
 const move=delta=>{const next=[...items];const target=index+delta;if(target<0||target>=items.length)return;[next[index],next[target]]=[next[target],next[index]];commit(next)};
 return <div className="cms-collection">
  <div className="cms-collection-head"><p>{items.length} entries · Changes apply when the page is published.</p><button type="button" className="primary" disabled={disabled||items.length>=100} onClick={add}>+ Add item</button></div>
  <div className="cms-collection-list" aria-label={field.label+' entries'}>{items.map((item,i)=><button type="button" key={item.slug} aria-pressed={active?.slug===item.slug} className={'cms-collection-item'+(active?.slug===item.slug?' active':'')} disabled={disabled} onClick={()=>setSelected(item.slug)}>{i+1}. {item.title||item.name||item.label||'Untitled'}</button>)}</div>
  {active?<div className="cms-collection-detail">
   <div className="cms-collection-controls"><strong>{active.title||active.name||active.label}</strong><button type="button" className="secondary" disabled={disabled||index===0} onClick={()=>move(-1)}>Move up</button><button type="button" className="secondary" disabled={disabled||index===items.length-1} onClick={()=>move(1)}>Move down</button><button type="button" className="secondary" disabled={disabled} onClick={()=>{if(window.confirm('Remove this entry from the draft? The public website changes only after publishing.')){commit(items.filter((_,i)=>i!==index));setSelected('')}}}>Remove</button></div>
   {['services.collection.services','projects.collection.projects'].includes(field.key)&&<p className="cms-collection-slug">Public URL: <code>/{field.key.split('.')[0]}/{active.slug}</code></p>}
   {['services.collection.services','projects.collection.projects'].includes(field.key)&&<div className="cms-seo-preview"><small>Search snippet preview (illustrative)</small><div>https://kandyads.lk/{field.key.split('.')[0]}/{active.slug}</div><strong>{active.seoTitle||active.title+' | Kandy Ads'}</strong><p>{active.seoDescription||active.desc||active.description||active.title+' — '+active.category+' portfolio work by Kandy Ads.'}</p></div>}
   <div className="cms-fields">{field.collectionFields.map(([key,label,type])=>type==='route'?<label key={key} className="cms-field"><span>{label}</span><select disabled={disabled} value={active[key]} onChange={e=>change(key,e.target.value)}>{['/services','/projects','/contact','/quote','/about','/industries','/process'].map(route=><option key={route} value={route}>{route}</option>)}</select></label>:<Field key={active.slug+'-'+key} field={{key:field.key+'.'+key,label,kind:type||'text',defaultValue:JSON.parse(field.defaultValue).find(item=>item.slug===active.slug)?.[key]||'',long:['desc','description','detailDescription','deliverables','materials','result'].includes(key)}} value={active[key]} disabled={disabled} onChange={v=>change(key,v)}/>)}</div>
  </div>:<p className="cms-empty">No entries. Add an item to begin.</p>}
 </div>;
}
function ContentActions({position,busy,dirty,hasDraft,onRestore,onSave}){
 return <div className={'cms-actions cms-actions--'+position} role="group" aria-label={position==='top'?'Top page actions':'Bottom page actions'}>
  <button type="button" className="secondary" disabled={busy} onClick={onRestore}>Restore defaults</button>
  <button type="button" className="secondary" disabled={busy||!dirty} onClick={()=>onSave('save')}><Save size={15}/> Save draft</button>
  <button type="button" className="primary" disabled={busy||(!dirty&&!hasDraft)} onClick={()=>onSave('publish')}><Send size={15}/> {busy?'Saving…':'Publish changes'}</button>
 </div>;
}
export default function WebsiteContentPage({seoOnly=false}){
 const pages=seoOnly?[['seo','SEO Management']]:contentPages;
 const [page,setPage]=useState(seoOnly?'seo':'home');
 const [record,setRecord]=useState(null);
 const [values,setValues]=useState({});
 const [query,setQuery]=useState('');
 const [section,setSection]=useState('');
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
 const activeSection=grouped.find(([name])=>name===section)||grouped[0];
 const select=next=>{if(next===page)return;if(dirty&&!window.confirm('Discard unsaved edits?'))return;setQuery('');setSection('');setPage(next)};
 const restore=()=>{if(record&&window.confirm('Restore the original content for this entire page? Save or publish to apply.'))setValues(Object.fromEntries(record.fields.map(f=>[f.key,f.defaultValue])))};
 const actionProps={busy,dirty,hasDraft:record?.hasDraft,onRestore:restore,onSave:action=>save(action)};
 const refresh=()=>{if(dirty&&!window.confirm('Discard unsaved edits and reload?'))return;setReload(v=>v+1)};
 const save=async action=>{
  if(!record||busy)return;
  if(action==='publish'&&!window.confirm('Publish these changes to the public website?'))return;
  setBusy(true);setError('');setNotice('');
  try{const response=await api.saveWebsiteContent(page,{action,revision:record.revision,values});setRecord(response.data);setValues(response.data.draft);setNotice(action==='publish'?'Content published. Refresh the public website to see the changes.':'Draft saved. Public content is unchanged.')}
  catch(e){setError(e.message)}finally{setBusy(false)}
 };
 return <div className="settings-page website-cms">
  <div className="page-head"><div><p className="eyebrow">ADMINISTRATION</p><h1>{seoOnly?'SEO Management':'Website Management'}</h1><p>{seoOnly?'Manage page titles, descriptions, social sharing images and indexing. Service and project detail SEO is edited within each collection entry.':'Edit public content without changing the website design. Save a draft before publishing, or publish your current edits directly.'}</p></div></div>
  <div className="cms-tabs" aria-label="Website pages">{pages.map(([key,label])=><button key={key} type="button" aria-pressed={page===key} className={page===key?'active':''} disabled={busy} onClick={()=>select(key)}>{label}</button>)}</div>
  {error&&<div role="alert" className="cms-notice cms-error">{error}</div>}
  {notice&&<div role="status" className="cms-notice">{notice}</div>}
  <section className="panel cms-panel"><div className="cms-toolbar"><div><h2><Globe size={20}/> {pages.find(([key])=>key===page)?.[1]}</h2><p>{record?(dirty?'Unsaved edits':record.hasDraft?'Unpublished draft':record.publishedAt?'Published':'Using original content'):'Content editor'}</p></div>{!record&&<button className="secondary" type="button" disabled={busy||loading} onClick={refresh}><RefreshCw size={15}/> Reload</button>}</div>
  {loading?<p>Loading content…</p>:record?<>
  <div className="cms-command-bar" role="group" aria-label="Website content tools">
   <div className="cms-search"><Search size={16} aria-hidden="true"/><input aria-label="Search content fields" placeholder="Find a heading, description or image…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
   <div className="cms-command-buttons">
    <button className="secondary" type="button" disabled={busy||loading} onClick={refresh}><RefreshCw size={15}/> Reload</button>
    {page!=='process'&&<ContentActions position="top" {...actionProps}/>}
   </div>
  </div>
  <p className="cms-action-note">{page==='process'?'The Process page is static and has no editable content.':'Save, publish and restore apply to the entire selected page, including edits in other sections.'}</p>
  {page!=='process'&&<div className="cms-workspace">
   <nav className="cms-section-nav" aria-label="Content sections">
    <div className="cms-section-nav-heading">Sections <span>{grouped.length}</span></div>
    {grouped.map(([name,fields])=>{
      const changed=fields.some(field=>values[field.key]!==record.draft[field.key]);
      return <button key={name} type="button" className={'cms-section-button'+(activeSection?.[0]===name?' active':'')} aria-current={activeSection?.[0]===name?'true':undefined} onClick={()=>setSection(name)} disabled={busy}>
       <span className="cms-section-label"><strong>{name}</strong><small>{fields.length} {fields.length===1?'field':'fields'}{changed?' · Unsaved':''}</small></span><ChevronRight size={15} aria-hidden="true"/>
      </button>
    })}
    {!grouped.length&&<p className="cms-empty">No matching sections.</p>}
   </nav>
   <div className="cms-section-editor">
    {activeSection?<><div className="cms-section-heading"><h3>{activeSection[0]}</h3><span>{activeSection[1].length} {activeSection[1].length===1?'field':'fields'}</span></div>
    {seoOnly&&(()=>{const key=activeSection[1][0].key.split('.')[1];const path=key==='home'?'/':'/'+key;const titleField=record.fields.find(f=>f.key==='seo.'+key+'.title');const descField=record.fields.find(f=>f.key==='seo.'+key+'.description');return <div className="cms-seo-preview"><small>Search snippet preview (illustrative)</small><div>https://kandyads.lk{path}</div><strong>{values[titleField.key]||titleField.defaultValue}</strong><p>{values[descField.key]||descField.defaultValue}</p></div>})()}
    <div className={'cms-fields'+(activeSection[1].some(f=>f.kind==='collection')?' cms-fields--collection':'')}>{activeSection[1].map(field=>{const Editor=field.kind==='collection'?CollectionEditor:Field;return <Editor key={field.key} field={field} value={values[field.key]} disabled={busy} onChange={value=>setValues(v=>({...v,[field.key]:value}))}/>})}</div></>:<p className="cms-empty">No matching fields. Try another search.</p>}
   </div>
  </div>}
  {page!=='process'&&<ContentActions position="bottom" {...actionProps}/>}</>:<p>Unable to load the content editor. Reload after checking the API and database migration.</p>}
  </section>
 </div>;
}
