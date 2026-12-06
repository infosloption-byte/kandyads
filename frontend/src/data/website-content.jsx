import React, { createContext, useContext, useEffect, useState } from 'react';
import * as defaults from '../site-data';
import { CONTACT_DETAILS as contactDefaults } from './contact-details';
import {resolveWebsiteMedia} from './media-url';
const API=import.meta.env.VITE_API_URL || (import.meta.env.DEV?'http://localhost:4000/api/v1':'');
const ContentContext=createContext({});
export function WebsiteContentProvider({children}){
 const [content,setContent]=useState({});
 useEffect(()=>{
  const api=import.meta.env.VITE_API_URL || (import.meta.env.DEV?'http://localhost:4000/api/v1':'');
  if(!api)return;
  const controller=new AbortController();
  const timer=window.setTimeout(()=>controller.abort(),5000);
  fetch(api.replace(/\/$/,'')+'/public/website-content',{signal:controller.signal,cache:'no-store'})
   .then(r=>{if(!r.ok)throw Error('CMS unavailable');return r.json()})
   .then(r=>{if(r.data&&typeof r.data==='object'&&!Array.isArray(r.data))setContent(r.data)})
   .catch(()=>{}).finally(()=>window.clearTimeout(timer));
  return()=>{window.clearTimeout(timer);controller.abort()};
 },[]);
 return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}
export function useCms(){
 const content=useContext(ContentContext);
 return (key,fallback)=>{
  if(!Object.hasOwn(content,key)||typeof content[key]!=='string'||!content[key].trim())return fallback;
  const value=resolveWebsiteMedia(content[key],API);
  if(typeof fallback!=='string')return value;
  const lead=/^\s/.test(fallback)?' ':'';
  const trail=/\s$/.test(fallback)?' ':'';
  return lead||trail?lead+value.trim()+trail:value;
 };
}
export function useSiteContent(){
 const cms=useCms();
 const phones=contactDefaults.phones.map((v,i)=>cms('contact.phone.'+i,v));
 const phoneHrefs=phones.map((v,i)=>{const d=v.replace(/[^0-9]/g,'');return d?'tel:+'+(d.startsWith('0')?'94'+d.slice(1):d):contactDefaults.phoneHrefs[i]});
 const whatsapp=cms('contact.whatsapp',contactDefaults.whatsapp);
 return {
  contactInfo:{phones,phoneHrefs,whatsapp,whatsappHref:'https://wa.me/'+whatsapp,emails:contactDefaults.emails.map((v,i)=>cms('contact.email.'+i,v)),addresses:contactDefaults.addresses.map((v,i)=>cms('contact.address.'+i,v))},
  services:defaults.services.map(s=>({...s,...Object.fromEntries(['title','kicker','desc'].map(k=>[k,cms('services.items.'+s.slug+'.'+k,s[k])])),image:cms('services.items.'+s.slug+'.image','')})),
  portfolio:defaults.portfolio.map((p,i)=>[cms('projects.items.'+i+'.title',p[0]),cms('projects.items.'+i+'.category',p[1]),cms('projects.items.'+i+'.image',p[2]),p[1]]),
  industries:defaults.industries.map((v,i)=>cms('industries.items.'+i+'.title',v)),
  reasons:defaults.reasons.map((v,i)=>[cms('home.reasons.'+i+'.title',v[0]),cms('home.reasons.'+i+'.description',v[1])]),
  brandExamples:defaults.brandExamples.map((v,i)=>({...v,name:cms('home.brands.'+i+'.name',v.name),logo:cms('home.brands.'+i+'.logo',v.logo)})),
  processSteps:defaults.processSteps.map((v,i)=>[v[0],cms('home.steps.'+i+'.title',v[1]),cms('home.steps.'+i+'.description',v[2])]),
 };
}
