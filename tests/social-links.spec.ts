import { test, expect } from '@playwright/test';

const sizes = [
  { width: 1440, height: 900, name: 'desktop' },
  { width: 768, height: 1024, name: 'tablet' },
  { width: 390, height: 844, name: 'mobile' },
];

for (const size of sizes) {
  test(`contact and footer socials at ${size.name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
    await page.locator('#contact').scrollIntoViewIfNeeded();
    const socials = page.locator('.contact-section .social-pills a');
    await expect(socials).toHaveCount(1);
    await expect(socials.first()).toHaveAttribute('aria-label', 'Shan on GitHub');
    await expect(socials.first()).toHaveAttribute('target', '_blank');
    await expect(socials.first()).toHaveAttribute('rel', 'noopener noreferrer');
    for (const label of ['LinkedIn', 'Kaggle', 'Hugging Face', 'Instagram', 'Threads', 'YouTube']) {
      await expect(page.locator(`a[aria-label="Shan on ${label}"]`)).toHaveCount(0);
    }
    await page.screenshot({ path: `audit-report-5/contact-${size.name}.png`, fullPage: false });
    await page.locator('.site-footer').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `audit-report-5/footer-${size.name}.png`, fullPage: false });
    expect(errors).toEqual([]);
  });
}

test('mobile navigation traps focus and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
  const toggle = page.locator('.nav-menu-toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const navLinks = page.locator('#primary-nav a');
  await navLinks.last().focus();
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
