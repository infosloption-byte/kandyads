import { useCms, useCollection } from '../data/website-content';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { PrimaryCTA } from '../site-shell';
import signage from '../assets/services/signage.webp';
import vehicle from '../assets/services/vehicle-branding.webp';
import retail from '../assets/services/retail-branding.webp';

const slides = [
  { label: 'Signage & signboards', image: signage, title: 'Make every location', accent: 'impossible to miss.', description: 'From illuminated signs to dimensional lettering, create a confident first impression that works day and night.', href: '/services', cta: 'Explore our services' },
  { label: 'Vehicle branding', image: vehicle, title: 'Take your brand', accent: 'further.', description: 'Turn everyday journeys into opportunities to be seen with carefully designed vehicle graphics and wraps.', href: '/projects', cta: 'Explore our work' },
  { label: 'Retail & commercial branding', image: retail, title: 'Make your space', accent: 'speak your brand.', description: 'Bring storefronts, interiors and customer touchpoints together with consistent design, production and installation.', href: '/services', cta: 'Explore our services' },
];
const labels = ['Kandy Ads introduction', ...slides.map(slide => slide.label)];
const SLIDE_INTERVAL = 6000;

function PhotoSlide({ slide }) {
  return <section className="hero home-photo-hero">
    <img className="home-photo-image" src={slide.image} alt="" decoding="async" />
    <div className="home-photo-shade" />
    <div className="container home-photo-content">
      <div className="eyebrow home-photo-animate"><span/>{slide.label}</div>
      <h2 className="home-photo-animate">{slide.title}<br/><em>{slide.accent}</em></h2>
      <p className="home-photo-animate">{slide.description}</p>
      <div className="hero-actions home-photo-animate"><PrimaryCTA>Start a project</PrimaryCTA><Link className="btn ghost" to={slide.href}>{slide.cta} <ChevronRight/></Link></div>
    </div>
  </section>;
}

export function HeroSlider({ children }) {
  const cms=useCms();
  const entries=useCollection('slides');
  const managedSlides=entries.map(slide=>({...slide,image:slide.image||({signage, 'vehicle-branding':vehicle,'retail-branding':retail}[slide.slug]||signage)}));
  const labels=['Kandy Ads introduction',...managedSlides.map(slide=>slide.label)];
  const [activeIndex, setActive] = useState(0);
  const active=activeIndex%labels.length;
  const [playing, setPlaying] = useState(true);
  const [slideFocused, setSlideFocused] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => typeof document !== 'undefined' && !document.hidden);
  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);
  useEffect(() => {
    if (!playing || slideFocused || !pageVisible || labels.length<2) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % labels.length), SLIDE_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [active, playing, slideFocused, pageVisible, labels.length]);
  const select = index => setActive((index + labels.length) % labels.length);
  return <div className={'home-hero-slider' + (active !== 0 ? ' is-photo-slide' : '')} role="region" aria-roledescription="carousel" aria-label="Kandy Ads highlights">
    <div className="home-hero-stage" aria-live={playing && !slideFocused ? 'off' : 'polite'}
      onFocusCapture={() => setSlideFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSlideFocused(false); }}>
      <div className={'home-hero-slide' + (active === 0 ? ' is-active' : '')} role="group" aria-roledescription="slide" aria-label={'1 of ' + labels.length + ': ' + labels[0]} aria-hidden={active !== 0} inert={active !== 0}>{children}</div>
      {managedSlides.map((slide, index) => <div key={slide.slug} className={'home-hero-slide' + (active === index + 1 ? ' is-active' : '')} role="group" aria-roledescription="slide" aria-label={(index + 2) + ' of ' + labels.length + ': ' + slide.label} aria-hidden={active !== index + 1} inert={active !== index + 1}><PhotoSlide slide={slide}/></div>)}
    </div>
    {labels.length>1&&<div className="container home-slider-controls">
      <div className="home-slider-dots" aria-label="Choose a slide">
        {labels.map((label, index) => <button key={index} type="button" className={active === index ? 'is-current' : ''} aria-label={'Slide ' + (index + 1) + ': ' + label} aria-current={active === index ? 'true' : undefined} onClick={() => select(index)}><span/></button>)}
      </div>
      <div className="home-slider-buttons">
        <span className="home-slider-count" aria-hidden="true">0{active + 1} / 0{labels.length}</span>
        <button type="button" aria-label="Previous slide" onClick={() => select(active - 1)}><ChevronLeft/></button>
        <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(value => !value)}>{playing ? <Pause/> : <Play/>}</button>
        <button type="button" aria-label="Next slide" onClick={() => select(active + 1)}><ChevronRight/></button>
      </div>
    </div>}
  </div>;
}

export function BeliefVideo() {
  const cms=useCms();
  const videoUrl=cms("home.video.url", "/media/kandyads-concept-showreel.webm");
  const poster=cms("home.video.poster", signage);
  const [failed, setFailed] = useState(false);
  useEffect(()=>setFailed(false),[videoUrl]);
  return <figure className="home-belief-video" aria-label="Advertising capabilities concept showreel">
    {failed ? <img className="home-belief-poster" src={poster} alt="Advertising and signage concept"/> :
      <video key={videoUrl} controls playsInline preload="none" poster={poster} aria-label="Kandy Ads advertising concept showreel" onError={() => setFailed(true)}>
        <source src={videoUrl} onError={() => setFailed(true)}/>
        Your browser does not support HTML video.
      </video>}
  </figure>;
}
