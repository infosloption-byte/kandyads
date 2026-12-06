import { useCms, useSiteContent } from '../data/website-content';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, Factory, Zap, MapPin, Palette, Truck, Layers3, Handshake, CheckCircle2 } from 'lucide-react';
import { Site, SectionHero, Reveal, SectionTag, PrimaryCTA } from '../site-shell';
import '../styles/about-process.css';

const capabilityIcons = [Palette, Truck, MapPin, Factory, Layers3, Zap];
const values = [
  {icon:ShieldCheck,title:'Quality-minded execution',text:'We consider suitable materials, finishing and longevity, not simply what looks good in a mockup.'},
  {icon:Factory,title:'Design meets production',text:'Creative decisions are informed by how a sign, display or installation is actually made.'},
  {icon:Handshake,title:'An accountable working relationship',text:'Communication, coordination and a practical handover stay part of the process.'},
];

export default function AboutPage() {
  const cms=useCms();
  const { services, reasons }=useSiteContent();

  return <Site>
    <SectionHero kicker={cms("about.AboutPage.hero.kicker", "ABOUT KANDY ADS")} title={cms("about.AboutPage.hero.title", "Creative ideas. Real-world execution.")} text={cms("about.AboutPage.hero.text", "We are a Kandy-based advertising and brand-visibility partner helping businesses translate their identity into signage, spaces, print and experiences people remember.")}/>
    <section className="container about-introduction">
      <Reveal><div><SectionTag>{cms("about.AboutPage.copy.01", "WHO WE ARE")}</SectionTag><h2>{cms("about.AboutPage.copy.02", "Local understanding.")}<br/><span>{cms("about.AboutPage.copy.03", "Practical creative thinking.")}</span></h2></div></Reveal>
      <div className="about-introduction-copy"><p>{cms("about.AboutPage.copy.04", "Kandy Ads works where design meets the physical world. Our focus is helping businesses become more visible and recognisable through the things customers actually encounter: storefronts, buildings, vehicles, campaigns and displays.")}</p><p>{cms("about.AboutPage.copy.05", "From an individual signboard to coordinated brand touchpoints, our approach brings the brief, design direction, production considerations and on-site delivery together.")}</p><p>{cms("about.AboutPage.copy.06", "Based in the Kandy area, we work with businesses that value a clear process, strong visual presentation and attention to the practical details behind every installation.")}</p></div>
    </section>
    <section className="about-story" aria-labelledby="about-story-title"><div className="container about-story-grid">
      <div><SectionTag light>{cms("about.AboutPage.copy.07", "OUR STORY")}</SectionTag><h2 id="about-story-title">{cms("about.AboutPage.copy.08", "Built around the craft of making brands visible.")}</h2></div>
      <div><p>{cms("about.AboutPage.copy.09", "Our story is reflected in the breadth of work we take on: signage and signboards, commercial branding, vehicle graphics, outdoor advertising, printing and event displays.")}</p><p>{cms("about.AboutPage.copy.10", "As business requirements expand from a single location to larger campaigns, the need remains the same: thoughtful design backed by practical production and dependable coordination.")}</p></div>
    </div></section>
    <section className="container about-capabilities" aria-labelledby="about-capabilities-title">
      <div className="about-section-heading"><div><SectionTag>{cms("about.AboutPage.copy.11", "WHAT WE CAN DO")}</SectionTag><h2 id="about-capabilities-title">{cms("about.AboutPage.copy.12", "One partner. Connected capabilities.")}</h2></div><p>{cms("about.AboutPage.copy.13", "We work across the environments where your brand needs to be seen—from the street to the storefront, the vehicle to the exhibition floor.")}</p></div>
      <div className="about-capability-grid">{services.map((service,i)=>{
        const Icon=capabilityIcons[i%capabilityIcons.length];
        return <Reveal key={service.slug} delay={Math.min(i*.04,.12)}><Link to={'/services/'+service.slug} className="about-capability-card"><div className="about-capability-card-top"><span>0{i+1}</span><Icon size={23} strokeWidth={1.6} aria-hidden="true"/></div><h3>{service.title}</h3><p>{service.desc}</p><span className="about-capability-more">{cms("about.AboutPage.copy.14", "Explore this service ")}<ArrowUpRight size={16}/></span></Link></Reveal>;
      })}</div>
    </section>
    <section className="about-statement"><div className="container"><div className="statement-number">{cms("about.AboutPage.copy.15", "OUR APPROACH / 01")}</div><h2>{cms("about.AboutPage.copy.16", "Advertising should not only look good in a presentation. ")}<span>{cms("about.AboutPage.copy.17", "It should work in the physical world.")}</span></h2></div></section>
    <section className="container about-result-feature" aria-labelledby="about-result-title">
      <Reveal><figure className="about-result-visual"><img src={cms("about.result.image", "/about/about-result.svg")} alt="Illustrative concept of a professionally branded retail space with coordinated storefront signage" loading="lazy" decoding="async"/><figcaption>{cms("about.AboutPage.copy.18", "Concept visualisation — an example of a coordinated brand environment, not a photographed client project.")}</figcaption></figure></Reveal>
      <div className="about-result-content"><SectionTag>{cms("about.AboutPage.copy.19", "THE RESULT")}</SectionTag><h2 id="about-result-title">{cms("about.AboutPage.copy.20", "A stronger presence, wherever people see your business.")}</h2><p>{cms("about.AboutPage.copy.21", "The final impression is the sum of many choices: clear signage, effective scale, considered materials, consistent graphics and confident installation.")}</p><p>{cms("about.AboutPage.copy.22", "Our work is about turning those details into physical touchpoints that feel purposeful, consistent and ready for everyday use.")}</p><Link to="/projects" className="text-link">{cms("about.AboutPage.copy.23", "Explore actual Kandy Ads projects ")}<ArrowUpRight size={17}/></Link></div>
    </section>
    <section className="container about-strengths" aria-labelledby="about-strengths-title">
      <div className="about-section-heading"><div><SectionTag>{cms("about.AboutPage.copy.24", "OUR STRENGTHS")}</SectionTag><h2 id="about-strengths-title">{cms("about.AboutPage.copy.25", "How we bring value to a project.")}</h2></div><p>{cms("about.AboutPage.copy.26", "We focus on the quality of the collaboration as much as the quality of the finished work.")}</p></div>
      <div className="about-strength-grid">{values.map((original,i)=>({...original,title:cms('about.values.'+i+'.title',original.title),text:cms('about.values.'+i+'.text',original.text)})).map((v,i)=>{const Icon=v.icon;return <Reveal key={v.title} delay={i*.05}><article><Icon size={26} strokeWidth={1.7} aria-hidden="true"/><span>0{i+1}</span><h3>{v.title}</h3><p>{v.text}</p></article></Reveal>})}</div>
    </section>
    <section className="container about-principles"><div><SectionTag>{cms("about.AboutPage.copy.27", "WHAT GUIDES US")}</SectionTag><h2>{cms("about.AboutPage.copy.28", "Clear thinking.")}<br/>{cms("about.AboutPage.copy.29", "Careful making.")}<br/><span>{cms("about.AboutPage.copy.30", "Visible results.")}</span></h2></div><div><p>{cms("about.AboutPage.copy.31", "We believe visibility solutions should suit the location, the audience and the operational reality of the business—not just the artwork on the screen.")}</p><ul>{reasons.slice(0,4).map(([title,detail])=><li key={title}><CheckCircle2 size={18} aria-hidden="true"/><div><strong>{title}</strong><span>{detail}</span></div></li>)}</ul></div></section>
    <section className="final-cta-wrap"><div className="container"><section className="lead-cta"><div><SectionTag light>{cms("about.AboutPage.copy.32", "START WITH A CONVERSATION")}</SectionTag><h2>{cms("about.AboutPage.copy.33", "Let's make your brand easier to notice.")}</h2><p>{cms("about.AboutPage.copy.34", "Tell us about your business, your location and what you want to achieve. We'll help define a practical next step.")}</p></div><PrimaryCTA>{cms("about.AboutPage.copy.35", "Get a Quote")}</PrimaryCTA></section></div></section>
  </Site>;
}
