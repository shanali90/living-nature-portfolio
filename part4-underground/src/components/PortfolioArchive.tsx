import React from 'react';
import { ProjectsSection } from './ProjectsSection';
import { portfolioConfig as c } from '../config/portfolioConfig';
import '../styles/archive.css';
import { SocialLinks } from './SocialLinks';
import { UndergroundScene } from './UndergroundScene';

export const PortfolioArchive:React.FC=()=> <main className="archive-shell">
 <UndergroundScene><ProjectsSection/></UndergroundScene>
 <div className="subterranean-slate">
  <section id="about" className="archive-section">
   <div className="about-layout"><div><div className="ui-chip"><span>About</span></div><h2 className="archive-heading">{c.identity.displayName}</h2><p className="about-lead">{c.about.bio}</p><h3>Education</h3><p className="about-body">{c.about.education}</p>
   {c.about.focusAreas.length>0&&<><h3>Focus areas</h3><div className="project-chip-row">{c.about.focusAreas.map(x=><span key={x}>{x}</span>)}</div></>}
   {c.about.techStack.length>0&&<><h3>Technology</h3><div className="project-chip-row">{c.about.techStack.map(x=><span key={x}>{x}</span>)}</div></>}</div>
   {c.about.approach.length>0&&<div><h3>Approach</h3><ul className="discipline-list">{c.about.approach.map(x=><li key={x.title} className="discipline-item"><h4>{x.title}</h4><p>{x.detail}</p></li>)}</ul></div>}</div>
  </section>
  <section id="contact" className="archive-section contact-section"><div className="contact-footer"><div><div className="ui-chip"><span>{c.identity.availability}</span></div><h2 className="archive-heading">{c.contact.heading}</h2><p className="about-body">{c.contact.note}</p>{c.identity.email&&<a className="contact-email" href={`mailto:${c.identity.email}`}>{c.identity.email}</a>}{c.identity.phone&&<a className="contact-phone" href={`tel:${c.identity.phone}`}>{c.identity.phone}</a>}<SocialLinks/></div>
   <div className="contact-meta"><span>{c.identity.location}</span></div></div></section>
  <footer className="site-footer"><div><a className="footer-brand" href="#top">{c.identity.fullName}</a><p>{c.identity.roleTitle}</p></div><nav aria-label="Footer navigation">{c.navigation.map(n=><a key={n.href} href={n.href}>{n.label}</a>)}</nav><div><h3>Connect</h3>{c.identity.email&&<a href={`mailto:${c.identity.email}`}>{c.identity.email}</a>}{c.identity.phone&&<a href={`tel:${c.identity.phone}`}>{c.identity.phone}</a>}<span>{c.identity.location}</span><SocialLinks/></div><small>© 2026 Shan Ali · Built with React, TypeScript and WebGL</small></footer>
 </div>
</main>;
