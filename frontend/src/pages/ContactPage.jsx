import { useCms, useSiteContent } from '../data/website-content';
import React from 'react';
import { ArrowUpRight, Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Site, SectionHero, SectionTag, PrimaryCTA } from '../site-shell';

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV?'http://localhost:4000/api/v1':'')).replace(/\/$/,'');

export default function ContactPage(){
  const cms=useCms();
  const { services, contactInfo }=useSiteContent();

  const [form,setForm]=React.useState({name:'',company:'',phone:'',email:'',service:'',requirement:'',website:''});
  const [state,setState]=React.useState({loading:false,error:'',success:''});
  const params=React.useMemo(()=>new URLSearchParams(window.location.search),[]);
  const update=e=>setForm(current=>({...current,[e.target.name]:e.target.value}));
  const submit=async e=>{e.preventDefault();setState({loading:true,error:'',success:''});try{if(!API_BASE)throw Error('Online submissions are not configured yet. Please contact us by phone or WhatsApp.');const response=await fetch(`${API_BASE}/public/contact`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,email:form.email.trim()||undefined,utmSource:params.get('utm_source')||undefined,utmMedium:params.get('utm_medium')||undefined,utmCampaign:params.get('utm_campaign')||undefined})});const payload=await response.json().catch(()=>({}));if(!response.ok||!payload.data?.leadId)throw new Error(payload?.error?.message||'Unable to send your enquiry.');setState({loading:false,error:'',success:payload.data?.message||'Thanks. Your enquiry has been received.'});setForm({name:'',company:'',phone:'',email:'',service:'',requirement:'',website:''});}catch(error){setState({loading:false,error:error.message||'Unable to send your enquiry.',success:''});}};
  return <Site>
    <SectionHero kicker={cms("contact.ContactPage.hero.kicker", "CONTACT")} title={cms("contact.ContactPage.hero.title", "Let's build something people notice.")} text={cms("contact.ContactPage.hero.text", "Tell us what you are trying to achieve, where it needs to happen and what you already have. We'll help shape the next step.")}/>
    <section className="container contact-grid">
      <div>
        <div className="contact-card"><Phone/><span>{cms("contact.ContactPage.copy.01", "WHATSAPP NUMBER")}</span><h3>{'+'+contactInfo.whatsapp}</h3><p>{cms("contact.ContactPage.copy.02", "For quick project discussions, measurements, site requirements and questions.")}</p><a href={`https://wa.me/${contactInfo.whatsapp}`}><MessageCircle size={16}/>{cms("contact.ContactPage.copy.03", " Start a WhatsApp conversation ")}<ArrowUpRight size={16}/></a></div>
        <div className="contact-card"><Phone/><span>{cms("contact.ContactPage.copy.04", "OFFICE PHONE")}</span><h3>{contactInfo.phones[1]}</h3><p><a href={contactInfo.phoneHrefs[0]}>{contactInfo.phones[0]}</a></p><p>{cms("contact.ContactPage.copy.05", "Call the office for project coordination and general enquiries.")}</p><a href={contactInfo.phoneHrefs[1]}><Phone size={16}/>{cms("contact.ContactPage.copy.06", " Call the office ")}<ArrowUpRight size={16}/></a></div>
        <div className="contact-card"><Mail/><span>{cms("contact.ContactPage.copy.07", "EMAIL ADDRESS")}</span><h3>{contactInfo.emails[1]}</h3><p><a href={'mailto:'+contactInfo.emails[0]}>{contactInfo.emails[0]}</a></p><p>{cms("contact.ContactPage.copy.08", "Send your brief, artwork, references or quotation request.")}</p><a href={`mailto:${contactInfo.emails[1]}`}><Mail size={16}/>{cms("contact.ContactPage.copy.09", " Send an email ")}<ArrowUpRight size={16}/></a></div>
        <div className="contact-card"><MapPin/><span>{cms("contact.ContactPage.copy.10", "LOCATION")}</span><h3>{contactInfo.addresses[0]}</h3><p>{contactInfo.addresses[1]}</p><p>{cms("contact.ContactPage.copy.11", "Our main location for project discussions and coordination.")}</p></div>
      </div>
      <form className="quote-form" onSubmit={submit}>
        <div className="form-heading"><SectionTag>{cms("contact.ContactPage.copy.12", "PROJECT ENQUIRY")}</SectionTag><h2>{cms("contact.ContactPage.copy.13", "Tell us about the job.")}</h2></div>
        {state.error&&<p className="form-error" role="alert">{state.error}</p>}{state.success&&<p className="form-success" role="status">{state.success}</p>}
        <label>{cms("contact.ContactPage.copy.14", "Name")}<input name="name" value={form.name} onChange={update} required placeholder="Your name"/></label>
        <label>{cms("contact.ContactPage.copy.15", "Company")}<input name="company" value={form.company} onChange={update} placeholder="Company name"/></label>
        <label>{cms("contact.ContactPage.copy.16", "Phone / WhatsApp")}<input name="phone" value={form.phone} onChange={update} required placeholder="Your phone number"/></label>
        <label>{cms("contact.ContactPage.copy.17", "Email")}<input name="email" value={form.email} onChange={update} type="email" placeholder="Your email address"/></label>
        <label>{cms("contact.ContactPage.copy.18", "Service")}<select name="service" value={form.service} onChange={update}><option value="">{cms("contact.ContactPage.copy.19", "Select a service")}</option>{services.map(s=><option key={s.slug} value={s.title}>{s.title}</option>)}</select></label>
        <label>{cms("contact.ContactPage.copy.20", "Project details")}<textarea name="requirement" value={form.requirement} onChange={update} required rows="6" placeholder="Location, size, quantity, deadline, materials, reference links or anything else we should know..."/></label>
        <label className="honeypot" aria-hidden="true">{cms("contact.ContactPage.copy.21", "Website")}<input name="website" value={form.website} onChange={update} tabIndex="-1" autoComplete="off"/></label>
        <button className="btn primary" type="submit" disabled={state.loading}>{state.loading?'Sending…':'Send enquiry'} <ArrowUpRight/></button>
        <p className="form-note">{cms("contact.ContactPage.copy.22", "Your enquiry is securely sent to the Kandy Ads lead pipeline. Source and campaign parameters are retained when present.")}</p>
      </form>
    </section>
    <section className="container contact-map" style={{marginBlock:'36px'}}><SectionTag>FIND US</SectionTag><h2>Our location</h2><iframe title="Kandy Ads office location" src={'https://maps.google.com/maps?q='+encodeURIComponent(contactInfo.addresses[0]+', Sri Lanka')+'&output=embed'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={{width:'100%',height:'clamp(280px,40vw,440px)',border:0,borderRadius:8}} allowFullScreen/><a className="text-link" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(contactInfo.addresses[0]+', Sri Lanka')} target="_blank" rel="noopener noreferrer">Open in Google Maps <ArrowUpRight size={16}/></a></section>
    <section className="container contact-bottom"><div><SectionTag>{cms("contact.ContactPage.copy.23", "NOT SURE WHERE TO START?")}</SectionTag><h2>{cms("contact.ContactPage.copy.24", "Use the ")}<span>{cms("contact.ContactPage.copy.25", "quick estimator.")}</span></h2><p>{cms("contact.ContactPage.copy.26", "Get a rough planning range, then send the estimate to our team for review.")}</p></div><PrimaryCTA>{cms("contact.ContactPage.copy.27", "Get a Quote")}</PrimaryCTA></section>
  </Site>;
}
