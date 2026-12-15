import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)); const out=resolve(root,'audit-report-4'); await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
for(const [name,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});await page.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'});await page.screenshot({path:resolve(out,`${name}-full.png`),fullPage:true});if(name==='desktop')await page.screenshot({path:resolve(root,'docs','hero.png')});console.log(name,await page.locator('.hero-headline').innerText());await page.close();}await browser.close();
