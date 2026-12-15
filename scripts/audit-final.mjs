import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve('audit-report-4');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const results = {};
for (const [name, width, height] of [['1440x900', 1440, 900], ['768x1024', 768, 1024], ['390x844', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await page.addInitScript(() => { window.__butterflyAudit = true; });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(width <= 1024 ? 9500 : 2200);
  await page.screenshot({ path: resolve(out, `full-${name}.png`), fullPage: true });
  results[name] = await page.evaluate(() => ({
    viewport: { width: innerWidth, height: innerHeight },
    canvasCount: document.querySelectorAll('.scene-layer canvas').length,
    webglActive: (window).__sceneTelemetry?.webglActive ?? false,
    handFallbacksHidden: [...document.querySelectorAll('.hand-whole-img')].every((el) => getComputedStyle(el).visibility === 'hidden'),
    butterflyCount: [...document.querySelectorAll('.butterfly-parallax-wrap')].filter((el) => getComputedStyle(el).display !== 'none' && Number(getComputedStyle(el).opacity) > 0).length,
    headlineLayers: [...document.querySelectorAll('.hero-line-stack')].map((stack) => [...stack.querySelectorAll('.hero-font-layer')].filter((el) => getComputedStyle(el).visibility === 'visible' && Number(getComputedStyle(el).opacity) > 0).length),
    currentBackdrop: document.querySelector('.backdrop-image')?.currentSrc,
    sceneTelemetry: (window).__sceneTelemetry ?? null,
    butterflyStates: (window).__butterflyLog ?? [],
    butterflyPositions: (window).__butterflyPositions ?? [],
  }));
  results[name].errors = errors;
  if (name === '1440x900') {
    await page.screenshot({ path: resolve(out, 'hero-1440x900.png') });
    await page.addStyleTag({ content: '.butterfly-stage,.ambient-seed-layer,.meadow-particle-layer{display:none!important}' });
    await page.screenshot({ path: resolve(out, 'hero-clean-1440x900.png') });
  }
  await page.close();
}
await writeFile(resolve(out, 'final-visual-logs.json'), JSON.stringify(results, null, 2));
await browser.close();
console.log(JSON.stringify(Object.fromEntries(Object.entries(results).map(([k,v]) => [k, {canvasCount:v.canvasCount,webglActive:v.webglActive,handFallbacksHidden:v.handFallbacksHidden,butterflyCount:v.butterflyCount,headlineLayers:v.headlineLayers,errors:v.errors.length,states:v.butterflyStates.length,positions:v.butterflyPositions.length}])) , null, 2));
