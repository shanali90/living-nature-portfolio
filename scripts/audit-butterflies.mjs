import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const out=resolve('audit-report-4'); await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2});
 await page.addInitScript(()=>{window.__butterflyAudit=true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});await page.waitForTimeout(1200);
 await page.screenshot({path:resolve(out,`butterflies-${name}.png`)});
 if(name==='desktop'){
  const max=await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
  for(let i=1;i<=12;i++){await page.evaluate(y=>window.scrollTo(0,y),Math.round(max*i/12));await page.waitForTimeout(10000)}
 }
 const report=await page.evaluate(()=>({states:window.__butterflyLog??[],positions:window.__butterflyPositions??[],visible:[...document.querySelectorAll('.butterfly-parallax-wrap')].filter(el=>getComputedStyle(el).display!=='none'&&Number(getComputedStyle(el).opacity)>0).length}));
 await writeFile(resolve(out,`butterflies-${name}-log.json`),JSON.stringify({viewport:{width,height},...report,errors},null,2));
 console.log(name,'visible',report.visible,'state transitions',report.states.length,'position samples',report.positions.length,'errors',errors.length);await page.close();
}
await browser.close();
