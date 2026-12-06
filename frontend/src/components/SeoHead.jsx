import {useEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {usePublishedContent} from '../data/website-content';
import {routeInfo,metadata} from '../data/seo-model';
export default function SeoHead(){
 const {pathname}=useLocation(),content=usePublishedContent();
 useEffect(()=>{
  const api=import.meta.env.VITE_API_URL||(import.meta.env.DEV?'http://localhost:4000/api/v1':'');
  const info=routeInfo(pathname,content,api);
  const head=document.head;
  const fragment=document.createElement('template');fragment.innerHTML=metadata(info,content);
  head.querySelectorAll('title,meta[name="description"],meta[name="robots"],link[rel="canonical"],meta[property^="og:"],meta[name^="twitter:"],script#ka-schema').forEach(node=>node.remove());
  head.append(fragment.content);
 },[pathname,content]);
 return null;
}
