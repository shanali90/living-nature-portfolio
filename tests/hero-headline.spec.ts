import { test, expect } from '@playwright/test';

for (const viewport of [{ width: 1440, height: 900 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
  test(`headline layers stay visible at ${viewport.width}px before and after hover`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('http://127.0.0.1:5173/');
    const headline = page.locator('.hero-headline');
    await expect(headline).toContainText('quiet light');
    await expect(headline).toContainText('& living motion.');
    const assertLayerCounts = async () => {
      await expect.poll(async () => page.locator('.hero-line-stack').evaluateAll(stacks => stacks.map(stack => [...stack.querySelectorAll('.hero-font-layer')].filter(el => getComputedStyle(el).visibility === 'visible' && Number(getComputedStyle(el).opacity) > 0).length))).toEqual([1, 1]);
    };
    await assertLayerCounts();
    await page.locator('.hero-headline').hover();
    await page.waitForTimeout(1200);
    await expect(headline).toContainText('quiet light');
    await expect(headline).toContainText('& living motion.');
    await assertLayerCounts();
  });
}

