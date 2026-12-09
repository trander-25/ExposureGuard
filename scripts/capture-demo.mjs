import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  await mkdir('docs/screenshots', { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await page.screenshot({ path: 'docs/screenshots/product-home.png' });
  await page.getByTestId('compare-trade').click();
  await page.screenshot({ path: 'docs/screenshots/product-impact.png' });
  await page.getByRole('button', { name: 'Data sources', exact: true }).click();
  await page.screenshot({ path: 'docs/screenshots/product-evidence.png' });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.mouse.move(0, 0);
  await page.locator('#impact').screenshot({ path: 'docs/screenshots/product-mobile.png' });
  console.log('Captured actual CMC-backed bright workspace; no AI requests.');
} finally {
  await browser.close();
}
