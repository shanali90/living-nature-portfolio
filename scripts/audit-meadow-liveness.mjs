import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve('audit-report-4');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const frames = [];
for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const first = resolve(out, `meadow-${name}-t0.png`);
  await page.screenshot({ path: first });
  await page.waitForTimeout(2400);
  const second = resolve(out, `meadow-${name}-t2.png`);
  await page.screenshot({ path: second });
  frames.push({ viewport: name, first, second });
  await page.close();
}
await writeFile(resolve(out, 'meadow-frame-pairs.json'), JSON.stringify(frames, null, 2));
await browser.close();
