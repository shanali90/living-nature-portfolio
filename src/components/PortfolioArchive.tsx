import React from 'react';
import { ProjectsSection } from './ProjectsSection';
import { portfolioConfig as c } from '../config/portfolioConfig';
import '../styles/archive.css';

export const PortfolioArchive:React.FC=()=> <main className="archive-shell">
 <div className="subterranean-slate">
  <section className="archive-section"><ProjectsSection/></section>
  <section id="about" className="archive-section">
   <div className="about-layout"><div><div className="ui-chip"><span>About</span></div><h2 className="archive-heading">{c.identity.displayName}</h2><p className="about-lead">{c.about.bio}</p><h3>Education</h3><p className="about-body">{c.about.education}</p>
   {c.about.focusAreas.length>0&&<><h3>Focus areas</h3><div className="project-chip-row">{c.about.focusAreas.map(x=><span key={x}>{x}</span>)}</div></>}
   {c.about.techStack.length>0&&<><h3>Technology</h3><div className="project-chip-row">{c.about.techStack.map(x=><span key={x}>{x}</span>)}</div></>}</div>
   {c.about.approach.length>0&&<div><h3>Approach</h3><ul className="discipline-list">{c.about.approach.map(x=><li key={x.title} className="discipline-item"><h4>{x.title}</h4><p>{x.detail}</p></li>)}</ul></div>}</div>
  </section>
  <footer id="contact" className="archive-section"><div className="contact-footer"><div><div className="ui-chip"><span>{c.identity.availability}</span></div><h2 className="archive-heading">{c.contact.heading}</h2><p className="about-body">{c.contact.note}</p>{c.identity.email&&<a className="contact-email" href={`mailto:${c.identity.email}`}>{c.identity.email}</a>}</div>
   <div className="contact-meta"><span>{c.identity.displayName} · {c.identity.location}</span><div className="contact-socials">{c.contact.socials.filter(x=>x.href).map(x=><a key={x.label} href={x.href} target={x.href.startsWith('http')?'_blank':undefined} rel={x.href.startsWith('http')?'noopener noreferrer':undefined}>{x.label}</a>)}</div></div></div></footer>
 </div>
</main>;
