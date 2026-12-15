import React, { useEffect, useState } from 'react';
import bundledRepos from '../data/github-repos.json';
import '../styles/projects.css';

type Repo = typeof bundledRepos[number];
const CACHE_KEY = 'github-repos-cache-v1';
const rank = (repo: Repo) => /jarvis|wheat|disease|nlp|chat|ai|ml|resume/i.test([repo.name, repo.description, ...repo.topics, repo.language].join(' ')) ? 0 : /portfolio|web/i.test(repo.name) ? 2 : 1;

export const ProjectsSection: React.FC = () => {
  const [repos, setRepos] = useState<Repo[]>(bundledRepos);
  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as { at: number; repos: Repo[] };
        if (Date.now() - parsed.at < 3600000) { setRepos(parsed.repos); return; }
      }
    } catch { /* use bundled data */ }
    fetch('https://api.github.com/users/shanali90/repos?per_page=100&sort=updated')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: Array<Record<string, unknown>>) => data.filter(r => !r.private && !r.fork).map(r => ({ name: String(r.name), description: String(r.description ?? ''), language: String(r.language ?? 'Other'), stars: Number(r.stargazers_count ?? 0), topics: (r.topics as string[] | undefined) ?? [], updated_at: String(r.updated_at), html_url: String(r.html_url) } as Repo)).sort((a,b) => rank(a)-rank(b) || a.name.localeCompare(b.name)))
      .then(data => { setRepos(data); sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), repos: data })); })
      .catch(() => {});
  }, []);
  return <section id="projects" className="archive-section projects-section">
    <div className="ui-chip"><span>GitHub · shanali90</span></div>
    <h2 className="archive-heading">Code &amp; AI Projects</h2>
    <p className="about-lead">BS Artificial Intelligence student at IMCS, University of Sindh. Building AI/ML projects alongside film editing.</p>
    <div className="project-grid">{repos.map(repo => <article className="project-card" key={repo.name}>
      <div className="project-thumb" style={{ backgroundImage: `linear-gradient(135deg, hsl(${(repo.name.length * 37) % 360} 45% 24%), hsl(${(repo.name.length * 37 + 70) % 360} 52% 42%)), url(https://opengraph.githubassets.com/1/shanali90/${repo.name})` }}>
        <span>{repo.language}</span>
      </div>
      <div className="project-card-body"><div className="project-status">{repo.language} · {new Date(repo.updated_at).toLocaleDateString('en', { month: 'short', year: 'numeric' })}</div>
        <h3>{repo.name}</h3><p>{repo.description || `${repo.language} project by shanali90.`}</p>
        <div className="project-footer"><span>★ {repo.stars}</span><a href={repo.html_url} target="_blank" rel="noopener noreferrer">View on GitHub <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M6 3h7v7M13 3 6 10M11 9v4H3V5h4"/></svg></a></div>
      </div>
    </article>)}</div>
  </section>;
};
