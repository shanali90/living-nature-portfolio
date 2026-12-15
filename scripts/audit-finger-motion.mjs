import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const out = resolve('audit-report-4');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.addInitScript(() => { (window).__fingerAudit = []; });
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.screenshot({ path: resolve(out, 'finger-motion-start.png') });
await page.evaluate(() => {
  const w = window;
  w.__fingerAuditTimer = window.setInterval(() => {
    if (w.__sceneTelemetry) w.__fingerAudit.push({ ...w.__sceneTelemetry });
  }, 200);
});
await page.waitForTimeout(20000);
await page.screenshot({ path: resolve(out, 'finger-motion-end.png') });
const report = await page.evaluate(() => ({ samples: (window).__fingerAudit ?? [], telemetry: (window).__sceneTelemetry ?? null }));
await writeFile(resolve(out, 'finger-joint-log.json'), JSON.stringify(report, null, 2));
await page.close();
await browser.close();
console.log('joint samples', report.samples.length, 'telemetry', !!report.telemetry);
