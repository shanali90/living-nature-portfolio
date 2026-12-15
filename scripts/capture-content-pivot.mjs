import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)); const out=resolve(root,'audit-report-5'); await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for(const [name,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2});await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});const h=await page.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<h;y+=Math.floor(height*.8)){await page.evaluate(y=>window.scrollTo(0,y),y);await page.waitForTimeout(180)}await page.locator('.project-card--featured').first().screenshot({path:resolve(out,`featured-card-${name}.png`)});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:resolve(out,`${name}-full.png`),fullPage:true});if(name==='desktop')await page.screenshot({path:resolve(root,'docs','hero.png')});console.log(name,await page.locator('.hero-headline').innerText());await page.close()}await browser.close();
