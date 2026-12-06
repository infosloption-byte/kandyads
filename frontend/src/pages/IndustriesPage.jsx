import { useCms, useSiteContent } from '../data/website-content';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { collectionDefaults } from '../data/collection-defaults';
import { industries as originalIndustries } from '../site-data';
import { Site, SectionHero, Reveal, SectionTag, PrimaryCTA } from '../site-shell';
import industryScenes from '../assets/industries/industry-scenes.webp';
import '../styles/industry-images.css';
const descriptions={
 'Retail & Supermarkets':'Storefront signage, promotions, wayfinding and in-store branding that help customers navigate and remember the brand.',
 'Banking & Finance':'Professional branch signage, directional systems, glass graphics and campaign displays for trusted customer environments.',
 'Hotels & Tourism':'Exterior identification, entrance branding, wayfinding and guest-facing displays designed for hospitality spaces.',
 'Education':'Campus signage, directional boards, building identification and event displays that make institutions easier to navigate.',
 'Healthcare':'Clear, durable and professional signage systems for hospitals, clinics, pharmacies and healthcare facilities.',
 'Food & Beverage':'Restaurant frontages, menu displays, illuminated signs, promotional graphics and vehicle branding for high-visibility locations.',
 'Real Estate':'Project hoardings, site signage, sales-office branding and directional systems that support developments and launches.',
 'Corporate':'Office branding, reception graphics, signage systems, wayfinding and campaign environments that reinforce corporate identity.'
};
// The six original AI-generated scenes are bundled in a single responsive image atlas.
// Columns 0–2 correspond to x positions 0%, 50%, 100%; rows 0–1 to y positions 0%, 100%.
// Finance and real estate reuse appropriate business scenes rather than inventing client work.
const scenes={
 'Retail & Supermarkets':{col:0,row:0,description:'Retail signage and branded storefront'},
 'Banking & Finance':{col:0,row:1,description:'Corporate reception and wayfinding'},
 'Hotels & Tourism':{col:1,row:0,description:'Hospitality entrance signage and wayfinding'},
 'Education':{col:2,row:1,description:'Campus and education signage'},
 'Healthcare':{col:1,row:1,description:'Healthcare reception and pharmacy branding'},
 'Food & Beverage':{col:2,row:0,description:'Restaurant storefront and menu signage'},
 'Real Estate':{col:0,row:0,description:'Commercial property storefront branding'},
 'Corporate':{col:0,row:1,description:'Corporate identity and reception signage'}
};

export default function IndustriesPage(){
  const cms=useCms();
  const { industryItems }=useSiteContent();
return <Site><SectionHero kicker={cms("industries.IndustriesPage.hero.kicker", "INDUSTRIES")} title={cms("industries.IndustriesPage.hero.title", "Advertising that fits the way your business operates.")} text={cms("industries.IndustriesPage.hero.text", "Different businesses have different visibility challenges. We adapt the solution to the customer journey, location, brand and practical demands of each sector.")}/><section className="container industries-lead"><SectionTag>{cms("industries.IndustriesPage.copy.01", "BUILT FOR BUSINESS")}</SectionTag><h2>{cms("industries.IndustriesPage.copy.02", "From first impression to everyday visibility.")}</h2><p>{cms("industries.IndustriesPage.copy.03", "Whether customers arrive at a branch, walk into a store, pass a fleet vehicle or enter a hotel, every physical touchpoint contributes to the experience.")}</p></section><div className="container industry-grid">{industryItems.map((item,i)=>{const original=originalIndustries[collectionDefaults.industries.findIndex(x=>x.slug===item.slug)];const scene=scenes[original]||scenes.Corporate;const image=item.image;return <Reveal key={item.slug} delay={i*.04}><article className="industry-card"><span>0{i+1}</span><div className="industry-card-image" role="img" aria-label={image?item.title:scene.description} style={{backgroundImage:`url(${image || industryScenes})`,backgroundSize:image?'cover':undefined,backgroundPosition:image?'center':`${scene.col*50}% ${scene.row*100}%`}}/><h2>{item.title}</h2><p>{item.description}</p><Link to="/contact">{cms("industries.IndustriesPage.copy.04", "Discuss this industry ")}<ArrowUpRight size={16}/></Link></article></Reveal>})}</div><section className="container industry-cta"><div><SectionTag>{cms("industries.IndustriesPage.copy.05", "YOUR BUSINESS")}</SectionTag><h2>{cms("industries.IndustriesPage.copy.06", "Tell us what customers should see first.")}</h2></div><PrimaryCTA>{cms("industries.IndustriesPage.copy.07", "Get a Quote")}</PrimaryCTA></section></Site>}

