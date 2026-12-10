import {seoDefaults} from './seo-defaults.js';
import {collectionDefaults} from './collection-defaults.js';
import {CONTACT_DETAILS} from './contact-details.js';
import {resolveWebsiteMedia} from './media-url.js';

export const SITE_ORIGIN='https://kandyads.lk';
export const DEFAULT_IMAGE=SITE_ORIGIN+'/brand/kandy-ads-logo-horizontal.png';
export const cleanPath=path=>String(path||'/').split(/[?#]/)[0].replace(/\/+$/,'')||'/';
const text=(v,fallback='')=>typeof v==='string'&&v.trim()?v.trim():fallback;
export function publishedCollection(content,name){
 const page=['slides','brands'].includes(name)?'home':name;
 try{const items=JSON.parse(content[page+'.collection.'+name]);if(Array.isArray(items))return items.filter(item=>item&&typeof item==='object'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug||'')&&typeof (item.title||item.name||item.label)==='string')}catch{}
 return collectionDefaults[name]||[];
}
export function absoluteImage(value,api){
 if(!value)return DEFAULT_IMAGE;
 try{
  if(value.startsWith('/api/v1/public/website-media/')&&!api)return DEFAULT_IMAGE;
  if(!/^https?:\/\//i.test(value)&&!/^\/(?!\/)/.test(value))return DEFAULT_IMAGE;
  const url=new URL(resolveWebsiteMedia(value,api),SITE_ORIGIN);
  if(url.username||url.password||!['https:','http:'].includes(url.protocol))return DEFAULT_IMAGE;
  if(url.protocol==='http:'&&!['localhost','127.0.0.1'].includes(url.hostname))return DEFAULT_IMAGE;
  return url.href;
 }catch{return DEFAULT_IMAGE}
}
function contact(content){
 return {phones:CONTACT_DETAILS.phones.map((v,i)=>text(content['contact.phone.'+i],v)),emails:CONTACT_DETAILS.emails.map((v,i)=>text(content['contact.email.'+i],v)),addresses:CONTACT_DETAILS.addresses.map((v,i)=>text(content['contact.address.'+i],v))};
}
export function routeInfo(path,content={},api=''){
 path=cleanPath(path);
 const page=Object.entries(seoDefaults).find(([,v])=>v.path===path);
 let key,base,entry,kind;
 if(page){[key,base]=page;}
 else{
  const m=/^\/(services|projects)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
  if(m){kind=m[1];entry=publishedCollection(content,kind).find(item=>item.slug===m[2]);}
  if(!entry)return {path,exists:false,title:'Page not found | Kandy Ads',description:'This page is no longer available.',heading:'Page not found',summary:'This page is no longer available. Explore our services and portfolio.',image:DEFAULT_IMAGE,canonical:SITE_ORIGIN+path,ogTitle:'Page not found | Kandy Ads',ogDescription:'This page is no longer available.',index:false};
  base={title:entry.title+' | Kandy Ads',description:kind==='services'?text(entry.desc,entry.title+' — advertising services by Kandy Ads.'):text(entry.description,entry.title+' — '+text(entry.category,'advertising')+' portfolio work by Kandy Ads.'),heading:entry.title,label:entry.title};
 }
 const read=name=>content['seo.'+key+'.'+name];
 const title=text(entry?entry.seoTitle:read('title'),base.title),description=text(entry?entry.seoDescription:read('description'),base.description);
 const heading=key==='home'?text(content['home.HomePage.copy.02'],'Visibility that makes your')+' '+text(content['home.HomePage.copy.03'],'business matter.'):base.heading;
 const summary=key==='home'?text(content['home.HomePage.copy.04'],base.description):base.description;
 return {path,key,kind,entry,exists:true,title,description,heading,summary,image:absoluteImage(entry?entry.seoImage||entry.image:read('image'),api),canonical:SITE_ORIGIN+path,ogTitle:text(entry?entry.ogTitle:read('ogTitle'),title),ogDescription:text(entry?entry.ogDescription:read('ogDescription'),description),index:(entry?entry.seoIndex:read('index'))!=='noindex'};
}
export function allRoutes(content={},api=''){
 const paths=[...Object.values(seoDefaults).map(v=>v.path),...['services','projects'].flatMap(name=>publishedCollection(content,name).map(item=>'/'+name+'/'+item.slug))];
 return [...new Set(paths)].map(path=>routeInfo(path,content,api));
}
export function structuredData(info,content={}){
 if(!info.exists)return {'@context':'https://schema.org','@graph':[]};
 const c=contact(content);
 const business={'@type':'LocalBusiness','@id':SITE_ORIGIN+'/#business',name:'Kandy Ads',url:SITE_ORIGIN+'/',image:DEFAULT_IMAGE,telephone:c.phones,email:c.emails,address:{'@type':'PostalAddress',streetAddress:c.addresses[0],addressCountry:'LK'}};
 const graph=[business,{'@type':'WebSite','@id':SITE_ORIGIN+'/#website',name:'Kandy Ads',url:SITE_ORIGIN+'/',publisher:{'@id':business['@id']},inLanguage:'en-LK'},{'@type':info.key==='contact'?'ContactPage':info.key==='about'?'AboutPage':'WebPage','@id':info.canonical+'#page',url:info.canonical,name:info.title,description:info.description,isPartOf:{'@id':SITE_ORIGIN+'/#website'},inLanguage:'en-LK'}];
 if(info.kind==='services')graph.push({'@type':'Service',name:info.entry.title,description:info.summary,url:info.canonical,provider:{'@id':business['@id']}});
 if(info.kind==='projects')graph.push({'@type':'CreativeWork',name:info.entry.title,description:info.summary,url:info.canonical,creator:{'@id':business['@id']}});
 if(info.path!=='/'){
  const crumbs=[{name:'Home',item:SITE_ORIGIN+'/'}];
  if(info.kind)crumbs.push({name:seoDefaults[info.kind].label,item:SITE_ORIGIN+'/'+info.kind});
  crumbs.push({name:info.entry?.title||seoDefaults[info.key].label,item:info.canonical});
  graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,...c}))});
 }
 return {'@context':'https://schema.org','@graph':graph};
}
export const escapeMarkup=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const safeJson=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
export function metadata(info,content={}){
 const e=escapeMarkup;
 return [
  '<title>'+e(info.title)+'</title>',
  '<meta name="description" content="'+e(info.description)+'"/>',
  '<meta name="robots" content="'+(info.index?'index, follow':'noindex, follow')+'"/>',
  '<link rel="canonical" href="'+e(info.canonical)+'"/>',
  ...Object.entries({'og:type':'website','og:site_name':'Kandy Ads','og:locale':'en_LK','og:title':info.ogTitle,'og:description':info.ogDescription,'og:url':info.canonical,'og:image':info.image}).map(([k,v])=>'<meta property="'+k+'" content="'+e(v)+'"/>'),
  ...Object.entries({'twitter:card':'summary_large_image','twitter:title':info.ogTitle,'twitter:description':info.ogDescription,'twitter:image':info.image}).map(([k,v])=>'<meta name="'+k+'" content="'+e(v)+'"/>'),
  '<script type="application/ld+json" id="ka-schema">'+safeJson(structuredData(info,content))+'</script>'
 ].join('\n');
}
export function sitemap(content={},api=''){
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+allRoutes(content,api).filter(info=>info.index).map(info=>'  <url><loc>'+escapeMarkup(info.canonical)+'</loc></url>').join('\n')+'\n</urlset>\n';
}
export function robots(){return 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+SITE_ORIGIN+'/sitemap.xml\n';}
const md=v=>String(v??'').replace(/[\r\n]+/g,' ').replace(/[<>\[\]()`]/g,'').trim();
export function llms(content={},api=''){
 const routes=allRoutes(content,api).filter(r=>r.index);
 return '# Kandy Ads\n\n> '+md(seoDefaults.home.description)+'\n\n'+[['Pages',r=>!r.kind],['Services',r=>r.kind==='services'],['Projects',r=>r.kind==='projects']].map(([heading,filter])=>'## '+heading+'\n\n'+routes.filter(filter).map(r=>'- ['+md(r.heading)+']('+r.canonical+'): '+md(r.summary)).join('\n')).join('\n\n')+'\n';
}
// Accessible HTML summary for all visitors before React mounts; not full SSR.
export function summaryHtml(info,content={}){
 const e=escapeMarkup;
 const links=Object.values(seoDefaults).map(p=>'<a href="'+e(p.path)+'">'+e(p.label)+'</a>').join(' · ');
 const entries=info.key==='projects'?publishedCollection(content,'projects'):['home','about','services'].includes(info.key)?publishedCollection(content,'services'):[];
 const list=entries.map(item=>'<li><a href="/'+(info.key==='projects'?'projects':'services')+'/'+e(item.slug)+'">'+e(item.title)+'</a>'+(item.desc?' — '+e(item.desc):'')+'</li>').join('');
 const industries=info.key==='industries'?publishedCollection(content,'industries').map(item=>'<li><strong>'+e(item.title)+'</strong> — '+e(item.description)+'</li>').join(''):'';
 const details=info.entry?[info.entry.detailHeading,info.entry.detailDescription,info.entry.deliverables,info.entry.location,info.entry.materials,info.entry.result].filter(Boolean).map(v=>'<p style="white-space:pre-line">'+e(v)+'</p>').join(''):'';
 const c=contact(content);
 const address=info.key==='contact'?'<address>'+c.addresses.map(e).join('<br/>')+'<br/>'+c.phones.map(e).join(' · ')+'<br/>'+c.emails.map(e).join(' · ')+'</address>':'';
 return '<main class="ka-html-summary" style="max-width:1100px;margin:48px auto;padding:24px;font:17px/1.6 Arial,sans-serif;color:#111"><nav aria-label="Website pages">'+links+'</nav><h1>'+e(info.heading)+'</h1><p>'+e(info.summary)+'</p>'+details+(list?'<ul>'+list+'</ul>':'')+(industries?'<ul>'+industries+'</ul>':'')+address+'</main>';
}
export function renderDocument(template,path,content={},api=''){
 const info=routeInfo(path,content,api);
 return {info,html:template.replace(/<!--KA_SEO_START-->[\s\S]*?<!--KA_SEO_END-->/,()=> '<!--KA_SEO_START-->\n'+metadata(info,content)+'\n<!--KA_SEO_END-->').replace(/<!--KA_SUMMARY_START-->[\s\S]*?<!--KA_SUMMARY_END-->/,()=> '<!--KA_SUMMARY_START-->'+summaryHtml(info,content)+'<!--KA_SUMMARY_END-->').replace(/<!--KA_CONTENT_START-->[\s\S]*?<!--KA_CONTENT_END-->/,()=> '<!--KA_CONTENT_START--><script type="application/json" id="ka-initial-content">'+safeJson(content)+'</script><!--KA_CONTENT_END-->')};
}
