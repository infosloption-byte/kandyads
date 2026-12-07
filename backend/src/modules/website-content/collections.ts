import {z} from 'zod';
export type Values=Record<string,string>;
export type CollectionField=[string,string,string?];
type Spec={page:string;label:string;fields:CollectionField[];items:Values[]};
export const specs:Record<string,Spec>={
  "services": {
    "page": "services",
    "label": "Services",
    "fields": [
      [
        "title",
        "Service name"
      ],
      [
        "kicker",
        "Short tagline"
      ],
      [
        "desc",
        "Summary"
      ],
      [
        "image",
        "Image",
        "media"
      ],
      [
        "detailHeading",
        "Detail heading"
      ],
      [
        "detailDescription",
        "Detail description"
      ],
      [
        "deliverables",
        "Deliverables (one per line)"
      ],
      [
        "category",
        "Related project category"
      ]
    ],
    "items": [
      {
        "slug": "signage",
        "title": "Signage & Signboards",
        "kicker": "BE SEEN. BE REMEMBERED.",
        "desc": "Indoor, outdoor, LED, neon, stainless steel, channel letters, pylon boards and custom sign systems built for visibility.",
        "image": "",
        "detailHeading": "A solution designed around the brand, the site and the way people see it.",
        "detailDescription": "",
        "deliverables": "Brief and site requirements review\nDesign direction and artwork support\nMaterial, finish and illumination recommendations\nProduction / fabrication and quality checks\nInstallation coordination and handover",
        "category": "Signage"
      },
      {
        "slug": "vehicle-branding",
        "title": "Vehicle Branding",
        "kicker": "TURN EVERY JOURNEY INTO MEDIA.",
        "desc": "High-impact vehicle graphics and wraps that turn fleets into moving brand touchpoints.",
        "image": "",
        "detailHeading": "A solution designed around the brand, the site and the way people see it.",
        "detailDescription": "",
        "deliverables": "Brief and site requirements review\nDesign direction and artwork support\nMaterial, finish and illumination recommendations\nProduction / fabrication and quality checks\nInstallation coordination and handover",
        "category": "Vehicle Branding"
      },
      {
        "slug": "outdoor-advertising",
        "title": "Outdoor Advertising",
        "kicker": "OWN THE STREET.",
        "desc": "Hoardings, flex displays, road signs, dealer boards and physical campaigns designed for local reach.",
        "image": "",
        "detailHeading": "A solution designed around the brand, the site and the way people see it.",
        "detailDescription": "",
        "deliverables": "Brief and site requirements review\nDesign direction and artwork support\nMaterial, finish and illumination recommendations\nProduction / fabrication and quality checks\nInstallation coordination and handover",
        "category": "Outdoor Advertising"
      },
      {
        "slug": "printing",
        "title": "Digital Printing & Displays",
        "kicker": "FROM ARTWORK TO FINISH.",
        "desc": "Large-format printing, stickers, sunboard panels, point-of-sale graphics and display systems.",
        "image": "",
        "detailHeading": "A solution designed around the brand, the site and the way people see it.",
        "detailDescription": "",
        "deliverables": "Brief and site requirements review\nDesign direction and artwork support\nMaterial, finish and illumination recommendations\nProduction / fabrication and quality checks\nInstallation coordination and handover",
        "category": "Print & Displays"
      },
      {
        "slug": "retail-branding",
        "title": "Retail & Commercial Branding",
        "kicker": "MAKE YOUR SPACE YOUR BRAND.",
        "desc": "Shopfronts, wall graphics, cladding, internal branding and wayfinding designed as one experience.",
        "image": "",
        "detailHeading": "A solution designed around the brand, the site and the way people see it.",
        "detailDescription": "",
        "deliverables": "Brief and site requirements review\nDesign direction and artwork support\nMaterial, finish and illumination recommendations\nProduction / fabrication and quality checks\nInstallation coordination and handover",
        "category": "Retail Branding"
      },
      {
        "slug": "events",
        "title": "Exhibitions & Promotional",
        "kicker": "SHOW UP STRONG.",
        "desc": "Exhibition stalls, X stands and promotional items that make launches and events memorable.",
        "image": "",
        "detailHeading": "A solution designed around the brand, the site and the way people see it.",
        "detailDescription": "",
        "deliverables": "Brief and site requirements review\nDesign direction and artwork support\nMaterial, finish and illumination recommendations\nProduction / fabrication and quality checks\nInstallation coordination and handover",
        "category": "Events"
      }
    ]
  },
  "projects": {
    "page": "projects",
    "label": "Projects",
    "fields": [
      [
        "title",
        "Project name"
      ],
      [
        "category",
        "Category"
      ],
      [
        "image",
        "Cover image",
        "media"
      ],
      [
        "description",
        "Project description"
      ],
      [
        "location",
        "Location"
      ],
      [
        "materials",
        "Materials / scope"
      ],
      [
        "result",
        "Result"
      ]
    ],
    "items": [
      {
        "slug": "casting-signs",
        "title": "Casting Signs",
        "category": "Signage",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "uncommon-signs",
        "title": "Uncommon Signs",
        "category": "Signage",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "cladding-and-facades",
        "title": "Cladding & Facades",
        "category": "Retail Branding",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "vehicle-branding",
        "title": "Vehicle Branding",
        "category": "Vehicle Branding",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "led-road-sign-boards",
        "title": "LED Road Sign Boards",
        "category": "Signage",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "sunboard-panels",
        "title": "Sunboard Panels",
        "category": "Print & Displays",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "promotional-items",
        "title": "Promotional Items",
        "category": "Promotional",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "x-stands",
        "title": "X Stands",
        "category": "Events",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "neon-sign-boards",
        "title": "Neon Sign Boards",
        "category": "Signage",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "stickers",
        "title": "Stickers",
        "category": "Print & Displays",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "exhibition-stalls",
        "title": "Exhibition Stalls",
        "category": "Events",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "stainless-steel-sign-boards",
        "title": "Stainless Steel Sign Boards",
        "category": "Signage",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "stand-boards",
        "title": "Stand Boards",
        "category": "Displays",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "dealer-boards",
        "title": "Dealer Boards",
        "category": "Retail Branding",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "fiber-letter-sign-boards",
        "title": "Fiber Letter Sign Boards",
        "category": "Signage",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "pylon-sign-boards",
        "title": "Pylon Sign Boards",
        "category": "Outdoor Advertising",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "export-sign-boards",
        "title": "Export Sign Boards",
        "category": "Signage",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "led-sign-boards",
        "title": "LED Sign Boards",
        "category": "Signage",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      },
      {
        "slug": "flex-hoardings",
        "title": "Flex Hoardings",
        "category": "Outdoor Advertising",
        "image": "",
        "description": "",
        "location": "",
        "materials": "",
        "result": ""
      }
    ]
  },
  "industries": {
    "page": "industries",
    "label": "Industries",
    "fields": [
      [
        "title",
        "Industry name"
      ],
      [
        "description",
        "Description"
      ],
      [
        "image",
        "Image",
        "media"
      ]
    ],
    "items": [
      {
        "slug": "retail-and-supermarkets",
        "title": "Retail & Supermarkets",
        "description": "Storefront signage, promotions, wayfinding and in-store branding that help customers navigate and remember the brand.",
        "image": ""
      },
      {
        "slug": "banking-and-finance",
        "title": "Banking & Finance",
        "description": "Professional branch signage, directional systems, glass graphics and campaign displays for trusted customer environments.",
        "image": ""
      },
      {
        "slug": "hotels-and-tourism",
        "title": "Hotels & Tourism",
        "description": "Exterior identification, entrance branding, wayfinding and guest-facing displays designed for hospitality spaces.",
        "image": ""
      },
      {
        "slug": "education",
        "title": "Education",
        "description": "Campus signage, directional boards, building identification and event displays that make institutions easier to navigate.",
        "image": ""
      },
      {
        "slug": "healthcare",
        "title": "Healthcare",
        "description": "Clear, durable and professional signage systems for hospitals, clinics, pharmacies and healthcare facilities.",
        "image": ""
      },
      {
        "slug": "food-and-beverage",
        "title": "Food & Beverage",
        "description": "Restaurant frontages, menu displays, illuminated signs, promotional graphics and vehicle branding for high-visibility locations.",
        "image": ""
      },
      {
        "slug": "real-estate",
        "title": "Real Estate",
        "description": "Project hoardings, site signage, sales-office branding and directional systems that support developments and launches.",
        "image": ""
      },
      {
        "slug": "corporate",
        "title": "Corporate",
        "description": "Office branding, reception graphics, signage systems, wayfinding and campaign environments that reinforce corporate identity.",
        "image": ""
      }
    ]
  },
  "slides": {
    "page": "home",
    "label": "Additional hero slides",
    "fields": [
      [
        "label",
        "Slide label"
      ],
      [
        "title",
        "Headline"
      ],
      [
        "accent",
        "Highlighted headline"
      ],
      [
        "description",
        "Description"
      ],
      [
        "image",
        "Background image",
        "media"
      ],
      [
        "cta",
        "Button label"
      ],
      [
        "href",
        "Button destination",
        "route"
      ]
    ],
    "items": [
      {
        "slug": "signage",
        "label": "Signage & signboards",
        "title": "Make every location",
        "accent": "impossible to miss.",
        "description": "From illuminated signs to dimensional lettering, create a confident first impression that works day and night.",
        "image": "",
        "cta": "Explore our services",
        "href": "/services"
      },
      {
        "slug": "vehicle-branding",
        "label": "Vehicle branding",
        "title": "Take your brand",
        "accent": "further.",
        "description": "Turn everyday journeys into opportunities to be seen with carefully designed vehicle graphics and wraps.",
        "image": "",
        "cta": "Explore our work",
        "href": "/projects"
      },
      {
        "slug": "retail-branding",
        "label": "Retail & commercial branding",
        "title": "Make your space",
        "accent": "speak your brand.",
        "description": "Bring storefronts, interiors and customer touchpoints together with consistent design, production and installation.",
        "image": "",
        "cta": "Explore our services",
        "href": "/services"
      }
    ]
  },
  "brands": {
    "page": "home",
    "label": "Brand partners",
    "fields": [
      [
        "name",
        "Brand name"
      ],
      [
        "logo",
        "Brand logo",
        "media"
      ]
    ],
    "items": [
      {
        "slug": "dsi",
        "name": "DSI",
        "logo": "https://static-01.daraz.lk/other/shop/df311e89ca0402775322d3387445bba0.jpeg"
      },
      {
        "slug": "ninetynine",
        "name": "NinetyNine",
        "logo": "https://www.google.com/s2/favicons?domain=ninetynine.lk&sz=128"
      },
      {
        "slug": "kfc",
        "name": "KFC",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/5/5d/KFC_2026_%28wordmark%29.svg"
      },
      {
        "slug": "pepsi",
        "name": "Pepsi",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/6/68/Pepsi_2023.svg"
      },
      {
        "slug": "puma",
        "name": "Puma",
        "logo": "https://upload.wikimedia.org/wikipedia/commons/a/ae/Puma-logo-%28text%29.svg"
      },
      {
        "slug": "fancy-point",
        "name": "Fancy Point",
        "logo": "https://www.mybizsl.lk/assets/imgs/clients/fancypoint.jpg"
      },
      {
        "slug": "arpico",
        "name": "Arpico",
        "logo": "https://ten.lk/media/809/arpico.webp?v=2"
      },
      {
        "slug": "ceylon-brands",
        "name": "Ceylon Brands",
        "logo": "https://www.google.com/s2/favicons?domain=ceylonbrands.lk&sz=128"
      }
    ]
  }
};
const legacy:Record<string,Values[]>={
  "services": [
    {
      "title": "services.items.signage.title",
      "kicker": "services.items.signage.kicker",
      "desc": "services.items.signage.desc",
      "image": "services.items.signage.image"
    },
    {
      "title": "services.items.vehicle-branding.title",
      "kicker": "services.items.vehicle-branding.kicker",
      "desc": "services.items.vehicle-branding.desc",
      "image": "services.items.vehicle-branding.image"
    },
    {
      "title": "services.items.outdoor-advertising.title",
      "kicker": "services.items.outdoor-advertising.kicker",
      "desc": "services.items.outdoor-advertising.desc",
      "image": "services.items.outdoor-advertising.image"
    },
    {
      "title": "services.items.printing.title",
      "kicker": "services.items.printing.kicker",
      "desc": "services.items.printing.desc",
      "image": "services.items.printing.image"
    },
    {
      "title": "services.items.retail-branding.title",
      "kicker": "services.items.retail-branding.kicker",
      "desc": "services.items.retail-branding.desc",
      "image": "services.items.retail-branding.image"
    },
    {
      "title": "services.items.events.title",
      "kicker": "services.items.events.kicker",
      "desc": "services.items.events.desc",
      "image": "services.items.events.image"
    }
  ],
  "projects": [
    {
      "title": "projects.items.0.title",
      "category": "projects.items.0.category",
      "image": "projects.items.0.image"
    },
    {
      "title": "projects.items.1.title",
      "category": "projects.items.1.category",
      "image": "projects.items.1.image"
    },
    {
      "title": "projects.items.2.title",
      "category": "projects.items.2.category",
      "image": "projects.items.2.image"
    },
    {
      "title": "projects.items.3.title",
      "category": "projects.items.3.category",
      "image": "projects.items.3.image"
    },
    {
      "title": "projects.items.4.title",
      "category": "projects.items.4.category",
      "image": "projects.items.4.image"
    },
    {
      "title": "projects.items.5.title",
      "category": "projects.items.5.category",
      "image": "projects.items.5.image"
    },
    {
      "title": "projects.items.6.title",
      "category": "projects.items.6.category",
      "image": "projects.items.6.image"
    },
    {
      "title": "projects.items.7.title",
      "category": "projects.items.7.category",
      "image": "projects.items.7.image"
    },
    {
      "title": "projects.items.8.title",
      "category": "projects.items.8.category",
      "image": "projects.items.8.image"
    },
    {
      "title": "projects.items.9.title",
      "category": "projects.items.9.category",
      "image": "projects.items.9.image"
    },
    {
      "title": "projects.items.10.title",
      "category": "projects.items.10.category",
      "image": "projects.items.10.image"
    },
    {
      "title": "projects.items.11.title",
      "category": "projects.items.11.category",
      "image": "projects.items.11.image"
    },
    {
      "title": "projects.items.12.title",
      "category": "projects.items.12.category",
      "image": "projects.items.12.image"
    },
    {
      "title": "projects.items.13.title",
      "category": "projects.items.13.category",
      "image": "projects.items.13.image"
    },
    {
      "title": "projects.items.14.title",
      "category": "projects.items.14.category",
      "image": "projects.items.14.image"
    },
    {
      "title": "projects.items.15.title",
      "category": "projects.items.15.category",
      "image": "projects.items.15.image"
    },
    {
      "title": "projects.items.16.title",
      "category": "projects.items.16.category",
      "image": "projects.items.16.image"
    },
    {
      "title": "projects.items.17.title",
      "category": "projects.items.17.category",
      "image": "projects.items.17.image"
    },
    {
      "title": "projects.items.18.title",
      "category": "projects.items.18.category",
      "image": "projects.items.18.image"
    }
  ],
  "industries": [
    {
      "title": "industries.items.0.title",
      "description": "industries.items.0.description",
      "image": "industries.items.0.image"
    },
    {
      "title": "industries.items.1.title",
      "description": "industries.items.1.description",
      "image": "industries.items.1.image"
    },
    {
      "title": "industries.items.2.title",
      "description": "industries.items.2.description",
      "image": "industries.items.2.image"
    },
    {
      "title": "industries.items.3.title",
      "description": "industries.items.3.description",
      "image": "industries.items.3.image"
    },
    {
      "title": "industries.items.4.title",
      "description": "industries.items.4.description",
      "image": "industries.items.4.image"
    },
    {
      "title": "industries.items.5.title",
      "description": "industries.items.5.description",
      "image": "industries.items.5.image"
    },
    {
      "title": "industries.items.6.title",
      "description": "industries.items.6.description",
      "image": "industries.items.6.image"
    },
    {
      "title": "industries.items.7.title",
      "description": "industries.items.7.description",
      "image": "industries.items.7.image"
    }
  ],
  "slides": [
    {
      "label": "home.slides.0.label",
      "title": "home.slides.0.title",
      "accent": "home.slides.0.accent",
      "description": "home.slides.0.description",
      "image": "home.slides.0.image",
      "cta": "home.slides.0.cta"
    },
    {
      "label": "home.slides.1.label",
      "title": "home.slides.1.title",
      "accent": "home.slides.1.accent",
      "description": "home.slides.1.description",
      "image": "home.slides.1.image",
      "cta": "home.slides.1.cta"
    },
    {
      "label": "home.slides.2.label",
      "title": "home.slides.2.title",
      "accent": "home.slides.2.accent",
      "description": "home.slides.2.description",
      "image": "home.slides.2.image",
      "cta": "home.slides.2.cta"
    }
  ],
  "brands": [
    {
      "name": "home.brands.0.name",
      "logo": "home.brands.0.logo"
    },
    {
      "name": "home.brands.1.name",
      "logo": "home.brands.1.logo"
    },
    {
      "name": "home.brands.2.name",
      "logo": "home.brands.2.logo"
    },
    {
      "name": "home.brands.3.name",
      "logo": "home.brands.3.logo"
    },
    {
      "name": "home.brands.4.name",
      "logo": "home.brands.4.logo"
    },
    {
      "name": "home.brands.5.name",
      "logo": "home.brands.5.logo"
    },
    {
      "name": "home.brands.6.name",
      "logo": "home.brands.6.logo"
    },
    {
      "name": "home.brands.7.name",
      "logo": "home.brands.7.logo"
    }
  ]
};
// SEO fields are optional so previously published collections remain compatible.
const seoItemFields:CollectionField[]=[['seoTitle','SEO title','seoTitle'],['seoDescription','Meta description','seoDescription'],['ogTitle','Social sharing title','seoTitle'],['ogDescription','Social sharing description','seoDescription'],['seoImage','Social sharing image','media'],['seoIndex','Search engine indexing','seoIndex']];
for(const name of ['services','projects']){specs[name].fields.push(...seoItemFields);for(const item of specs[name].items)for(const [key] of seoItemFields)item[key]=key==='seoIndex'?'index':'';}
export const collectionKey=(name:string)=>specs[name].page+'.collection.'+name;
export const collectionFields=Object.entries(specs).map(([name,s])=>({page:s.page,key:collectionKey(name),label:s.label,defaultValue:JSON.stringify(s.items),kind:'collection',group:s.label,collectionFields:s.fields}));
export function effectiveCollection(name:string,values:Values){
 const s=specs[name],key=collectionKey(name);
 if(typeof values[key]==='string'){
  if(!['services','projects'].includes(name))return values[key];
  return JSON.stringify(parseCollection(key,values[key]));
 }
 return JSON.stringify(s.items.map((item,i)=>({...item,...Object.fromEntries(Object.entries(legacy[name][i]).filter(([,old])=>typeof values[old]==='string').map(([k,old])=>[k,values[old]]))})));
}
export function parseCollection(key:string,value:string):Values[]{
 const name=Object.keys(specs).find(n=>collectionKey(n)===key);
 if(!name)throw Error('Unknown collection');
 const spec=specs[name];if(value.length>350000)throw Error('Collection is too large');
 const items=z.array(z.record(z.string(),z.string())).max(100).parse(JSON.parse(value));
 const ids=new Set<string>();
 for(const item of items){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug||'')||item.slug.length>100||ids.has(item.slug))throw Error('Each item requires a unique URL slug (lowercase letters, numbers and hyphens).');
  ids.add(item.slug);
  const allowed=new Set(['slug',...spec.fields.map(f=>f[0])]);
  if(Object.keys(item).some(k=>!allowed.has(k)))throw Error('Unknown collection field');
  for(const [k,label,type] of spec.fields){
   if(['services','projects'].includes(name)&&seoItemFields.some(f=>f[0]===k)&&item[k]===undefined)item[k]=k==='seoIndex'?'index':'';
   const v=item[k];if(typeof v!=='string'||v.length>(type==='media'?2048:type==='seoTitle'?120:type==='seoDescription'?320:5000))throw Error(label+' is invalid');
   if(type==='seoIndex'&&!['index','noindex'].includes(v))throw Error('Select a valid indexing option');
   if(['title','name','label','category'].includes(k)&&!v.trim())throw Error(label+' is required');
   if(k==='category'&&name==='projects'&&v.trim().toLowerCase()==='all')throw Error('All is reserved for the project filter.');
   if(type==='route'&&!['/services','/projects','/contact','/quote','/about','/industries','/process'].includes(v))throw Error('Select a valid page destination');
   if(type==='media'&&v){
    const original=spec.items.find(x=>x.slug===item.slug)?.[k];
    if(v===original)continue;
    if(/[\s"'()<>\\]/.test(v))throw Error(label+' is not a valid URL');
    if(!/^\/(?!\/)/.test(v)){const url=new URL(v);if(url.protocol!=='https:'||url.username||url.password)throw Error(label+' must use HTTPS or a local media path');}
   }
  }
 }
 return items.map(item=>Object.fromEntries(['slug',...spec.fields.map(f=>f[0])].map(k=>[k,item[k]])));
}
export function collectionMedia(key:string,value:string){
 const name=Object.keys(specs).find(n=>collectionKey(n)===key);
 if(!name)return [];
 return parseCollection(key,value).flatMap(item=>specs[name].fields.filter(f=>f[2]==='media').map(([k])=>item[k])).filter(Boolean);
}
