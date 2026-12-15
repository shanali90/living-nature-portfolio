import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve('audit-report-4');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
await page.screenshot({ path: resolve(out, 'webgl-handoff-static.png') });
const staticState = await page.evaluate(() => ({ fallbackVisible: [...document.querySelectorAll('.hand-whole-img')].every((e) => getComputedStyle(e).visibility === 'visible'), canvasOpacity: getComputedStyle(document.querySelector('.scene-layer canvas')).opacity }));
await page.waitForTimeout(8000);
await page.screenshot({ path: resolve(out, 'webgl-handoff-active.png') });
const activeState = await page.evaluate(() => ({ fallbackHidden: [...document.querySelectorAll('.hand-whole-img')].every((e) => getComputedStyle(e).visibility === 'hidden'), canvasOpacity: getComputedStyle(document.querySelector('.scene-layer canvas')).opacity, source: document.querySelector('.backdrop-image')?.currentSrc }));
await writeFile(resolve(out, 'webgl-handoff.json'), JSON.stringify({ staticState, activeState }, null, 2));
await page.close();
await browser.close();
console.log(JSON.stringify({ staticState, activeState }, null, 2));
