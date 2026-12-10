const defaults = {
  "home": {
    "path": "/",
    "label": "Home",
    "title": "Advertising & Signage in Kandy | Kandy Ads",
    "description": "Kandy Ads designs, produces and installs signage, vehicle branding, retail graphics, outdoor advertising and displays in Kandy, Sri Lanka.",
    "heading": "Visibility that makes your business matter."
  },
  "about": {
    "path": "/about",
    "label": "About",
    "title": "About Kandy Ads | Advertising & Brand Visibility",
    "description": "Meet Kandy Ads, a Kandy-based advertising and brand visibility partner connecting creative design, production and installation.",
    "heading": "Creative ideas. Real-world execution."
  },
  "services": {
    "path": "/services",
    "label": "Services",
    "title": "Advertising, Signage & Branding Services | Kandy Ads",
    "description": "Explore signage, vehicle branding, outdoor advertising, digital printing, retail branding and promotional services from Kandy Ads.",
    "heading": "Advertising and branding services"
  },
  "projects": {
    "path": "/projects",
    "label": "Projects",
    "title": "Advertising & Branding Portfolio | Kandy Ads",
    "description": "Browse Kandy Ads portfolio projects across signage, vehicle graphics, commercial branding, printing, displays and outdoor advertising.",
    "heading": "Proof is the portfolio."
  },
  "industries": {
    "path": "/industries",
    "label": "Industries",
    "title": "Advertising Solutions by Industry | Kandy Ads",
    "description": "Discover advertising and signage solutions for retail, hospitality, finance, education, healthcare and other business environments.",
    "heading": "Advertising that fits the way your business operates."
  },
  "process": {
    "path": "/process",
    "label": "Process",
    "title": "Our Design, Production & Installation Process | Kandy Ads",
    "description": "See how Kandy Ads coordinates discovery, design, production, installation and ongoing support for advertising projects.",
    "heading": "Our process"
  },
  "contact": {
    "path": "/contact",
    "label": "Contact",
    "title": "Contact Kandy Ads | Advertising in Kandy, Sri Lanka",
    "description": "Contact Kandy Ads for advertising, signage and branding enquiries, office directions and project discussions in Sri Lanka.",
    "heading": "Let's build something people notice."
  },
  "quote": {
    "path": "/quote",
    "label": "Quote",
    "title": "Request an Advertising Quote | Kandy Ads",
    "description": "Plan your signage or branding project with the Kandy Ads quotation estimator and submit your requirements for review.",
    "heading": "Request a quote"
  }
} as const;
const settings = [["title","SEO title","seoTitle"],["description","Meta description","seoDescription"],["ogTitle","Social sharing title","seoTitle"],["ogDescription","Social sharing description","seoDescription"],["image","Social sharing image","media"],["index","Search engine indexing","seoIndex"]] as const;
export const seoFields=Object.entries(defaults).flatMap(([key,page])=>settings.map(([name,label,kind])=>({page:'seo',key:'seo.'+key+'.'+name,label,kind,group:page.label,defaultValue:name==='title'?page.title:name==='description'?page.description:name==='index'?'index':''})));
