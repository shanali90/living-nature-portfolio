import { mkdir, writeFile } from 'node:fs/promises';
const base='https://api.github.com/repos/shanali90/';
const headers={Accept:'application/vnd.github+json','User-Agent':'living-nature-portfolio'};
const hidden=['skills-copilot-codespaces-vscode','skills-introduction-to-github','skills-introduction-to-github2','my-portfolio','living-nature-portfolio'];
const response=await fetch('https://api.github.com/users/shanali90/repos?per_page=100&sort=updated',{headers}).catch(()=>null);
if(!response?.ok){console.warn('GitHub API unavailable; preserving bundled projects.generated.json')}
else {
const repos=(await response.json()).filter(r=>!r.fork&&!r.private);
const data=[];
for(const repo of repos){
 const [readme,languages]=await Promise.all([
  fetch(base+encodeURIComponent(repo.name)+'/readme',{headers}).then(async r=>r.ok?await r.json():null).catch(()=>null),
  fetch(base+encodeURIComponent(repo.name)+'/languages',{headers}).then(async r=>r.ok?await r.json():{}).catch(()=>({}))
 ]);
 if(hidden.includes(repo.name)||/my clone repository|^exercise/i.test(repo.description||'')) continue;
 let readmeText=''; if(readme?.content){try{readmeText=Buffer.from(readme.content,'base64').toString('utf8')}catch{}}
 const lines=readmeText.split(/\r?\n/).map(s=>s.replace(/^#+\s*|^[-*]\s*/,'').trim()).filter(s=>s.length>28&&!/^https?:\/\//.test(s));
 const clean=repo.name.replace(/[_-]+/g,' ').replace(/\b\w/g,m=>m.toUpperCase()).replace(/\bAi\b/g,'AI').replace(/\bNlp\b/g,'NLP');
 const summary=(repo.description || lines.find(s=>!s.startsWith('!')) || '').replace(/\bcinematic\b/gi,'modern');
 const category=/face|vision|wheat|disease/i.test(repo.name+' '+summary)?'Computer Vision':/nlp|cosine|language/i.test(repo.name+' '+summary)?'NLP':/jarvis|chat|ai|resume/i.test(repo.name+' '+summary)?'AI Agent':'Web App';
 data.push({name:repo.name,title:clean,summary,description:lines.slice(0,3).join('\n\n').replace(/\bcinematic\b/gi,'modern'),features:lines.filter(s=>/^features?|^[-*]|^\d+[.)]/i.test(s)).slice(0,6),language:repo.language||Object.keys(languages)[0]||'Other',languages:Object.keys(languages),topics:repo.topics||[],category,updated_at:repo.updated_at,html_url:repo.html_url,homepage:repo.homepage||'',readmeMissing:!readmeText});
}
const order=['mark-liv-jarvis','AI_based_face_attendance','wheat_disease_project','ai-cv-screening-tool','resumeiq','ai-youtube-video-summarizer'];
const rank=r=>{let i=order.indexOf(r.name);return i<0?100:i};
data.sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name));await mkdir(new URL('../src/data/',import.meta.url),{recursive:true});await writeFile(new URL('../src/data/projects.generated.json',import.meta.url),JSON.stringify({repos:data,featuredOrder:order,hiddenRepos:hidden},null,2)+'\n');console.log(`fetched ${data.length} repos; missing README: ${data.filter(r=>r.readmeMissing).map(r=>r.name).join(', ')}`);
}
