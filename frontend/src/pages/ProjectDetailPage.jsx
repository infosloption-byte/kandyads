import React from 'react';
import {Link,useParams} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {Site,SectionHero,SectionTag,PrimaryCTA} from '../site-shell';
import {useSiteContent,useContentLoading} from '../data/website-content';
import ProjectImage,{resolveProjectImage} from '../components/ProjectImage';
export default function ProjectDetailPage(){
 const loading=useContentLoading();const {slug}=useParams();const {projects}=useSiteContent();const project=projects.find(p=>p.slug===slug);
 if(!project&&loading)return <Site><SectionHero kicker="LOADING" title="Preparing your page" text="Loading published details."/></Site>;if(!project)return <Site><SectionHero kicker="PROJECTS" title="Project not found" text="This project is no longer listed."/><section className="container project-note"><Link className="btn ghost" to="/projects">View projects</Link></section></Site>;
 return <Site><SectionHero kicker={'PROJECT / '+project.category.toUpperCase()} title={project.title} text={project.description||''}/>
 <section className="container detail-hero"><div className="detail-panel"><SectionTag>PROJECT DETAILS</SectionTag><h2>{project.title}</h2><dl>{[['Category',project.category],['Location',project.location],['Materials / scope',project.materials],['Result',project.result]].filter(([,value])=>value).map(([label,value])=><React.Fragment key={label}><dt><strong>{label}</strong></dt><dd style={{margin:'8px 0 20px',whiteSpace:'pre-line'}}>{value}</dd></React.Fragment>)}</dl><PrimaryCTA>Get a Quote</PrimaryCTA></div><div className="detail-feature"><a href={resolveProjectImage(project.image)} target="_blank" rel="noopener noreferrer" aria-label="Open full project image"><ProjectImage filename={project.image} alt={project.title} loading="eager"/></a></div></section><section className="container project-note"><Link className="text-link" to="/projects">View all projects <ArrowUpRight size={16}/></Link><PrimaryCTA>Start a project</PrimaryCTA></section></Site>
}
