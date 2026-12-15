import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve('audit-report-4');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const results = {};
for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 768, 1024], ['mobile', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
  await page.screenshot({ path: resolve(out, `hands-${name}.png`) });
  results[name] = await page.evaluate(() => {
    const rect = (selector) => { const r = document.querySelector(selector)?.getBoundingClientRect(); return r ? { x:r.x, y:r.y, width:r.width, height:r.height, right:r.right, bottom:r.bottom } : null; };
    const robot = rect('.hand-whole-img--robot');
    const human = rect('.hand-whole-img--human');
    const tipR = robot && { x: robot.x + robot.width * 0.9892, y: robot.y + robot.height * 0.6613 };
    const tipH = human && { x: human.x + human.width * 0.0106, y: human.y + human.height * 0.1476 };
    return { viewport:{width:innerWidth,height:innerHeight}, robot, human, robotTip:tipR, humanTip:tipH,
      fingertipGap:tipR&&tipH?Math.hypot(tipH.x-tipR.x,tipH.y-tipR.y):null,
      headline:rect('.hero-headline'), tagline:rect('.hero-tagline'), cta:rect('.hero-primary-cta'), hands:rect('.hands-stage'), scene:rect('.scene-layer') };
  });
  await page.close();
}
await writeFile(resolve(out, 'hand-placement.json'), JSON.stringify(results, null, 2));
await browser.close();
console.log(JSON.stringify(results, null, 2));
