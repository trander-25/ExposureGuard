import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
});
test('starter and primary finding stay together on desktop', async ({ page }) => {
  await expect(page.getByTestId('holding-row')).toHaveCount(3);
  await expect(page.getByTestId('portfolio-total')).toHaveText('$10,000');
  if (page.viewportSize()!.width >= 1280)
    await expect(page.getByTestId('compare-trade')).toBeInViewport({ ratio: 1 });
  await page.getByTestId('compare-trade').click();
  await expect(page.getByTestId('main-finding')).toHaveText('You already invest in NVIDIA.');
  await expect(page.getByTestId('asset-impact-value')).toContainText('41.7%');
  if (page.viewportSize()!.width >= 1280) expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.getByRole('tab', { name: 'By issuer', exact: true }).click();
  await expect(page.locator('.comparison-chart')).toContainText('Ondo Assets');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('editing persists and a deliberately empty portfolio stays empty', async ({ page }) => {
  await page.getByRole('button', { name: 'Edit portfolio', exact: true }).click();
  await page.getByLabel('USD value for NVDAX').fill('3100');
  await page.getByLabel('USD value for NVDAX').press('Tab');
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.getByTestId('portfolio-total')).toHaveText('$10,100');
  await page.getByRole('button', { name: 'Edit portfolio', exact: true }).click();
  await page.getByRole('button', { name: 'Clear portfolio', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.getByTestId('build-portfolio')).toBeEnabled();
  await expect(page.getByTestId('holding-row')).toHaveCount(0);
  await expect(page.getByTestId('compare-trade')).toBeDisabled();
});
test('evidence and exported report retain actual source provenance', async ({ page }) => {
  await page.getByTestId('compare-trade').click();
  await page.getByRole('button', { name: 'Data sources', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Data sources & details' })).toContainText(
    '/v5/real-world-assets/quotes/latest',
  );
  await page.getByRole('tab', { name: 'Calculations', exact: true }).click();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download report' }).click();
  const report = JSON.parse(await readFile((await (await downloading).path())!, 'utf8'));
  expect(report.after.totalValueUsd).toBe(12000);
  expect(['live', 'cached']).toContain(report.sources.dataState);
  expect(report.sources.etfAsOf).toBe('2026-12-07');
  await page.getByRole('tab', { name: 'Relationships', exact: true }).click();
  await page.getByRole('button', { name: 'Backed Assets', exact: true }).click();
  await expect(page.getByRole('table').last()).toContainText('NVDAX');
  await expect(page.getByRole('table').last()).toContainText('TSLAX');
});
test('switching wrappers preserves asset allocation', async ({ page }) => {
  await page.getByRole('button', { name: 'Switch a holding', exact: true }).click();
  await page.getByLabel('Position to reduce').selectOption('ai-nvidia');
  await page.getByTestId('compare-trade').click();
  await expect(page.getByTestId('main-finding')).toHaveText(
    'Different token. Same NVIDIA allocation.',
  );
  await expect(page.getByTestId('asset-impact-value')).toContainText('30.0%');
  await expect(page.locator('.impact-metrics')).toContainText('$10,000');
});
test('@live backend parameter validation and real data policy', async ({ request }) => {
  expect((await request.get('/api/quotes?ids=999999')).status()).toBe(400);
  expect((await request.get('/api/quotes?url=https://example.com')).status()).toBe(400);
  const health = await (await request.get('/api/health')).json();
  expect(health.dataPolicy).toBe('real-only');
  expect(health.demoFallbackEnabled).toBe(false);
});
