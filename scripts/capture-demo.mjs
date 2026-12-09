import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
async function settled(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(Array.from(document.images).map((image) => image.decode()));
  });
  let previous = 0,
    stable = 0;
  for (let attempt = 0; attempt < 30 && stable < 3; attempt++) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    stable = height === previous ? stable + 1 : 0;
    previous = height;
    await page.waitForTimeout(100);
  }
}
try {
  await mkdir('docs/screenshots/release', { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(base);
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await settled(page);
  await page.screenshot({ path: 'docs/screenshots/release/portfolio-1440.png', fullPage: true });
  await page.getByLabel('Investment amount (USD)').fill('0');
  await expect(page.getByTestId('main-finding')).toHaveText('Your portfolio is unchanged.');
  await settled(page);
  await page.screenshot({
    path: 'docs/screenshots/release/zero-investment-1440.png',
    fullPage: true,
  });
  await page.getByLabel('Investment amount (USD)').fill('5000');
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [390, 500],
  ]) {
    await page.setViewportSize({ width, height });
    await page.getByTestId('build-portfolio').click();
    await page.getByRole('combobox', { name: 'Token you own', exact: true }).click();
    await expect(page.locator('.asset-popover')).toBeVisible();
    await page.screenshot({ path: `docs/screenshots/release/add-after-${width}-${height}.png` });
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
  }
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 844 });
    await page.goto(`${base}/methodology`);
    if (width > 900) await page.locator('.document-nav-links a[href="#simulation"]').click();
    else await page.getByLabel('Jump to section').selectOption('simulation');
    await page.screenshot({ path: `docs/screenshots/release/methodology-active-${width}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('link', { name: 'Explore', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Explore RWA tokens' })).toBeVisible();
  await settled(page);
  await page.screenshot({ path: 'docs/screenshots/release/explore-1440.png', fullPage: true });
  await page.screenshot({
    path: 'docs/screenshots/release/explore-1440-settled.png',
    fullPage: true,
  });
  await page.getByRole('link', { name: 'Data & API', exact: true }).click();
  await expect(page.getByTestId('actual-cmc-evidence')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/release/data-1440.png', fullPage: true });
  await page.goto(base);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId('compare-trade')).toBeEnabled();
  await page.screenshot({ path: 'docs/screenshots/release/portfolio-390.png', fullPage: true });
  console.log('Captured the actual CMC-backed release. No AI generation requested.');
} finally {
  await browser.close();
}
