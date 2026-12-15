import React, { useEffect, useMemo, useRef, useState } from 'react';
import generated from '../data/projects.generated.json';
import { portfolioConfig } from '../config/portfolioConfig';
import '../styles/projects.css';

type Project=typeof generated.repos[number];
const all=(generated.repos as Project[]).filter(p=>!portfolioConfig.projects.hiddenRepos.includes(p.name));
const featured=portfolioConfig.projects.featuredOrder.map(name=>all.find(p=>p.name===name)).filter((p):p is Project=>Boolean(p));
const more=all.filter(p=>!portfolioConfig.projects.featuredOrder.includes(p.name));
const overrides=portfolioConfig.projects.overrides;
const details=(p:Project)=>({...p,...overrides[p.name],stack:overrides[p.name]?.stack??p.languages,pipeline:overrides[p.name]?.pipeline??['Input','Processing','Model','Output']});
const titleOf=(p:Project)=>overrides[p.name]?.title??p.title;

function Pipeline({steps}:{steps:string[]}){return <svg className="project-pipeline" viewBox="0 0 640 90" role="img" aria-label={`Pipeline: ${steps.join(' to ')}`}>{steps.map((s,i)=><g key={s} transform={`translate(${i*160+10},10)`}><rect width="128" height="52" rx="14"/><text x="64" y="32" textAnchor="middle">{s}</text>{i<steps.length-1&&<path d="M132 36h24m-8-7 8 7-8 7"/>}</g>)}</svg>}

export const ProjectsSection:React.FC=()=>{
 const [selected,setSelected]=useState<number|null>(null); const opener=useRef<HTMLElement|null>(null); const previousScroll=useRef(0); const dialog=useRef<HTMLDivElement>(null);
 const projects=useMemo(()=>[...featured,...more],[]);
 const open=(idx:number, source:HTMLElement)=>{opener.current=source;previousScroll.current=window.scrollY;setSelected(idx);history.pushState({project:true},'',`#project-${projects[idx].name}`)};
 const navigate=(idx:number)=>{const next=(idx+projects.length)%projects.length;setSelected(next);history.replaceState({project:true},'',`#project-${projects[next].name}`)};
 const close=()=>{setSelected(null);history.replaceState(null,'',location.pathname+location.search);requestAnimationFrame(()=>{window.scrollTo(0,previousScroll.current);opener.current?.focus()})};
 useEffect(()=>{const hash=decodeURIComponent(location.hash);const match=hash.startsWith('#project-')?projects.findIndex(p=>`#project-${p.name}`===hash):-1;if(match>=0)setSelected(match);const pop=()=>{const h=decodeURIComponent(location.hash);const i=projects.findIndex(p=>`#project-${p.name}`===h);setSelected(i>=0?i:null)};addEventListener('popstate',pop);return()=>removeEventListener('popstate',pop)},[projects]);
 useEffect(()=>{if(selected===null)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';dialog.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==='Escape')close();if(e.key==='Tab'&&dialog.current){const els=[...dialog.current.querySelectorAll<HTMLElement>('button,a[href],video,[tabindex="0"]')].filter(el=>el.offsetParent);const first=els[0],last=els[els.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};addEventListener('keydown',key);return()=>{document.body.style.overflow=old;removeEventListener('keydown',key)}},[selected]);
 const card=(p:Project,idx:number,large:boolean)=><button key={p.name} type="button" className={`project-card ${large?'project-card--featured':''}`} onClick={e=>open(idx,e.currentTarget)} aria-label={`Open project: ${titleOf(p)}`}>
  <div className="project-thumb" style={{'--thumb-position':`${(idx * 37 + 11) % 100}% ${(idx * 53 + 17) % 100}%`} as React.CSSProperties}>
   <div className="project-thumb-crop" aria-hidden="true" />
   <img className="project-thumb-real" src={overrides[p.name]?.thumbnail||`/assets/projects/${p.name}.webp`} alt="" loading="lazy" onError={e=>{e.currentTarget.style.display='none'}}/>
   <h3>{titleOf(p)}</h3></div>
  <div className="project-card-body"><span className="project-status">{overrides[p.name]?.category||p.category} · {new Date(p.updated_at).getFullYear()}</span><p>{overrides[p.name]?.summary||p.summary}</p><div className="project-footer"><span>{overrides[p.name]?.category||p.category} · {p.language}</span><span className="project-pill">View project <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8h10m-5-5 5 5-5 5"/></svg></span></div></div>
 </button>;
 return <section id="projects" className="projects-section">
  <div className="underground-header"><div className="ui-chip"><span>Featured projects</span></div><h2 className="underground-heading">Selected AI Projects</h2></div>
  <div className="project-grid project-grid--featured">{featured.map(p=>card(p,projects.indexOf(p),true))}</div>
  {more.length>0&&<><h2 className="archive-heading more-projects-heading">More projects</h2><div className="project-grid project-grid--more">{more.map(p=>card(p,projects.indexOf(p),false))}</div></>}
  {selected!==null&&projects[selected]&&(()=>{const p=details(projects[selected]);return <div className="project-modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><div className="project-modal" ref={dialog} role="dialog" aria-modal="true" aria-labelledby="project-title" tabIndex={-1}>
    <button className="project-modal-close" onClick={close} aria-label="Close project">×</button><header className="project-modal-header"><img src={p.thumbnail||`/assets/projects/${p.name}.webp`} alt="" onError={e=>{e.currentTarget.style.display='none'}}/><div><span className="ui-chip">{p.category||'AI / Machine Learning'} · {new Date(p.updated_at).getFullYear()}</span><h2 id="project-title">{p.title}</h2><p>{p.stack.join(' · ')}</p></div></header>
    <section><h3>Overview</h3><p>{p.description||p.summary}</p>{p.readmeMissing&&<p className="project-note">Project details need owner review.</p>}</section>
    {p.features.length>0&&<section><h3>Key features</h3><ul>{p.features.slice(0,6).map(x=><li key={x}>{x}</li>)}</ul></section>}
    <section><h3>How it works</h3><Pipeline steps={p.pipeline}/></section>
    {p.demo&&<a href={p.demo} target="_blank" rel="noopener noreferrer">Live demo</a>}
    <footer className="project-modal-actions"><a className="project-pill project-pill--primary" href={p.html_url} target="_blank" rel="noopener noreferrer">View code on GitHub</a>{p.homepage&&<a href={p.homepage} target="_blank" rel="noopener noreferrer">Live demo</a>}<div><button onClick={()=>navigate(selected-1)}>← Previous</button><button onClick={()=>navigate(selected+1)}>Next →</button></div></footer>
   </div></div>})()}
 </section>
};

