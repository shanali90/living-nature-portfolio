import { mkdir, writeFile } from 'node:fs/promises';
const response = await fetch('https://api.github.com/users/shanali90/repos?per_page=100&sort=updated', { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'living-nature-portfolio' } });
if (!response.ok) throw new Error(`GitHub API failed: ${response.status}`);
const repos = (await response.json()).filter(repo => !repo.private && !repo.fork).map(repo => ({ name: repo.name, description: repo.description ?? '', language: repo.language ?? 'Other', stars: repo.stargazers_count, topics: repo.topics ?? [], updated_at: repo.updated_at, html_url: repo.html_url }));
const rank = repo => /jarvis|wheat|disease|nlp|chat|ai|ml|resume/i.test([repo.name, repo.description, ...repo.topics, repo.language].join(' ')) ? 0 : /portfolio|web/i.test(repo.name) ? 2 : 1;
repos.sort((a,b) => rank(a)-rank(b) || a.name.localeCompare(b.name));
await mkdir(new URL('../src/data/', import.meta.url), { recursive: true });
await writeFile(new URL('../src/data/github-repos.json', import.meta.url), JSON.stringify(repos, null, 2) + '\n');
console.log(`Wrote ${repos.length} public non-fork repositories`);
