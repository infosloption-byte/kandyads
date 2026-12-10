import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {allRoutes,renderDocument,sitemap,robots,llms} from '../src/data/seo-model.js';
const dist=resolve('dist');
const template=await readFile(resolve(dist,'index.html'),'utf8');
await writeFile(resolve(dist,'seo-template.html'),template);
for(const info of allRoutes()){
 const folder=resolve(dist,'.'+info.path);
 await mkdir(folder,{recursive:true});
 await writeFile(resolve(folder,'index.html'),renderDocument(template,info.path).html);
}
for(const [name,body] of Object.entries({'sitemap.xml':sitemap(),'robots.txt':robots(),'llms.txt':llms()}))await writeFile(resolve(dist,name),body);
console.log('Generated '+allRoutes().length+' SEO page snapshots and crawl files.');
