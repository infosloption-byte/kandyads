import React, { createContext, useContext, useEffect, useState } from 'react';
import * as defaults from '../site-data';
import { CONTACT_DETAILS as contactDefaults } from './contact-details';
import {resolveWebsiteMedia} from './media-url';
import {collectionDefaults} from './collection-defaults';
const API=import.meta.env.VITE_API_URL || (import.meta.env.DEV?'http://localhost:4000/api/v1':'');
const ContentContext=createContext({content:{},loading:false});
export function WebsiteContentProvider({children}){
 const [content,setContent]=useState(()=>{try{return JSON.parse(document.getElementById('ka-initial-content')?.textContent||'{}')}catch{return {}}});
 const [loading,setLoading]=useState(Boolean(API));
 useEffect(()=>{
  const api=import.meta.env.VITE_API_URL || (import.meta.env.DEV?'http://localhost:4000/api/v1':'');
  if(!api)return;
  let canceled=false;
  const controller=new AbortController();
  const timer=window.setTimeout(()=>controller.abort(),5000);
  fetch(api.replace(/\/$/,'')+'/public/website-content',{signal:controller.signal,cache:'no-store'})
   .then(r=>{if(!r.ok)throw Error('CMS unavailable');return r.json()})
   .then(r=>{if(r.data&&typeof r.data==='object'&&!Array.isArray(r.data))setContent(r.data)})
   .catch(()=>{}).finally(()=>{window.clearTimeout(timer);if(!canceled)setLoading(false)});
  return()=>{canceled=true;window.clearTimeout(timer);controller.abort()};
 },[]);
 return <ContentContext.Provider value={{content,loading}}>{children}</ContentContext.Provider>;
}
export function useCms(){
 const {content}=useContext(ContentContext);
 return (key,fallback)=>{
  if(!(/^home\.HomePage\.copy\.(0[1-9]|10|11)$/.test(key)||key==='home.video.url'||key==='home.video.poster'||key==='about.result.image'||/^contact\.(phone|email|address)\.\d+$/.test(key)||key==='contact.whatsapp'))return fallback;
  if(!Object.hasOwn(content,key)||typeof content[key]!=='string'||!content[key].trim())return fallback;
  const value=resolveWebsiteMedia(content[key],API);
  if(typeof fallback!=='string')return value;
  const lead=/^\s/.test(fallback)?' ':'';
  const trail=/\s$/.test(fallback)?' ':'';
  return lead||trail?lead+value.trim()+trail:value;
 };
}
export function usePublishedContent(){return useContext(ContentContext).content;}
export function useContentLoading(){return useContext(ContentContext).loading;}
export function useCollection(name){
 const {content}=useContext(ContentContext);
 const page=['slides','brands'].includes(name)?'home':name;
 const original=collectionDefaults[name]||[];
 let entries=original;
 try{const value=content[page+'.collection.'+name];if(typeof value==='string'){const parsed=JSON.parse(value);if(Array.isArray(parsed))entries=parsed;}}catch{}
 return entries.map(item=>({...item,...Object.fromEntries(['image','logo'].filter(k=>typeof item[k]==='string').map(k=>[k,resolveWebsiteMedia(item[k],API)]))}));
}
export function useSiteContent(){
 const cms=useCms();
 const services=useCollection('services'),projects=useCollection('projects'),industryItems=useCollection('industries'),brands=useCollection('brands');
 const phones=contactDefaults.phones.map((v,i)=>cms('contact.phone.'+i,v));
 const phoneHrefs=phones.map((v,i)=>{const d=v.replace(/[^0-9]/g,'');return d?'tel:+'+(d.startsWith('0')?'94'+d.slice(1):d):contactDefaults.phoneHrefs[i]});
 const whatsapp=cms('contact.whatsapp',contactDefaults.whatsapp);
 const projectItems=projects.map(p=>({...p,image:p.image||defaults.portfolio[collectionDefaults.projects.findIndex(x=>x.slug===p.slug)]?.[2]||''}));
 return {
  contactInfo:{phones,phoneHrefs,whatsapp,whatsappHref:'https://wa.me/'+whatsapp,emails:contactDefaults.emails.map((v,i)=>cms('contact.email.'+i,v)),addresses:contactDefaults.addresses.map((v,i)=>cms('contact.address.'+i,v))},
  services,projects:projectItems,portfolio:projectItems.map(p=>[p.title,p.category,p.image,p.category,p.slug]),
  industries:industryItems.map(v=>v.title),industryItems,
  reasons:defaults.reasons,
  brandExamples:brands.map(b=>({...defaults.brandExamples[collectionDefaults.brands.findIndex(x=>x.slug===b.slug)],...b})),
  processSteps:defaults.processSteps,
 };
}
