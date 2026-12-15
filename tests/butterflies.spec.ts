import { test, expect } from '@playwright/test';

test('butterflies share one state loop and cover perch flight states', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => { (window as Window & {__butterflyAudit?:boolean}).__butterflyAudit = true; });
  await page.goto('http://127.0.0.1:5173/');
  await expect.poll(() => page.locator('.butterfly-parallax-wrap:visible').count()).toBe(6);
  await page.waitForTimeout(15000);
  const report = await page.evaluate(() => ({
    states: [...new Set(((window as Window & {__butterflyLog?:Array<{state:string}>}).__butterflyLog ?? []).map(x=>x.state))],
    count: document.querySelectorAll('.butterfly-stage').length,
  }));
  expect(report.count).toBe(1);
  expect(report.states).toEqual(expect.arrayContaining(['FLY','APPROACH','LAND','REST','TAKEOFF']));
});

test('three butterflies remain visible on mobile and reduced motion rests them', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:5173/');
  await expect.poll(() => page.locator('.butterfly-parallax-wrap:visible').count()).toBe(3);
  await expect(page.locator('.butterfly-flight-anchor[data-state="rest"]')).toHaveCount(6);
});
