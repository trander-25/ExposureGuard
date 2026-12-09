import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { chooseToken } from '../../scripts/browser-actions.mjs';
const key = 'exposure-guard:portfolio:v1';
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await expect(page.getByTestId('holding-row')).toHaveCount(4);
});
test('first visit has four real token quantities and an immediate complete simulation', async ({
  page,
}) => {
  await expect(page.getByRole('heading', { name: 'Portfolio overview' })).toBeVisible();
  await expect(page.getByTestId('portfolio-total')).toHaveText('$10,000');
  await expect(page.getByTestId('impact-underlying')).toContainText('20.0%');
  await expect(page.getByTestId('impact-underlying')).toContainText('46.7%');
  await expect(page.getByTestId('impact-largest')).toContainText('70.0%');
  await expect(page.getByTestId('main-finding')).toHaveText(
    'Another token, shared NVIDIA exposure.',
  );
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
  expect(
    saved.every(
      (p: { inputMode: string; quantity: number }) => p.inputMode === 'quantity' && p.quantity > 0,
    ),
  ).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('gold and zero simulations calculate locally and do not change holdings', async ({ page }) => {
  let posts = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/analyst')) posts++;
  });
  const before = await page.evaluate((k) => localStorage.getItem(k), key);
  await chooseToken(page, 'RWA token', 'XAUt');
  await expect(page.getByTestId('impact-underlying')).toContainText('80.0%');
  await expect(page.getByTestId('impact-underlying')).toContainText('+10.00 pp');
  await page.getByLabel('Investment amount (USD)').fill('0');
  await expect(page.getByTestId('main-finding')).toHaveText('Your portfolio is unchanged.');
  await expect(page.getByTestId('impact-underlying')).toContainText('0.00 pp');
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(before);
  expect(posts).toBe(0);
  await page.getByLabel('Investment amount (USD)').fill('-1');
  await expect(page.getByTestId('compare-trade')).toBeDisabled();
});
test('quantity editing, removal, undo and reset persist correctly', async ({ page }) => {
  await page.getByRole('button', { name: 'Edit PAXG', exact: true }).click();
  await page.getByLabel('Token quantity', { exact: true }).fill('1');
  await page.getByTestId('save-holding').click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Edit PAXG', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Edit PAXG', exact: true }).click();
  await expect(page.getByLabel('Token quantity', { exact: true })).toHaveValue('1');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.getByRole('button', { name: 'Remove XAUt', exact: true }).click();
  await expect(page.getByTestId('holding-row')).toHaveCount(3);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByTestId('holding-row')).toHaveCount(4);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByTestId('portfolio-total')).toHaveText('$10,000');
});
test('adding a USD holding stores quantity and an empty portfolio stays empty', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'No holdings yet' })).toBeVisible();
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe('[]');
  await page.getByTestId('build-portfolio').click();
  await chooseToken(page, 'Token you own', 'PAXG');
  await page.getByLabel('Position value (USD)', { exact: true }).fill('1000');
  await page.getByTestId('save-holding').click();
  await expect(page.getByTestId('holding-row')).toHaveCount(1);
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
  expect(saved[0].inputMode).toBe('quantity');
  expect(saved[0].quantity).toBeGreaterThan(0);
});
test('explorer filters actual tokens and hands the selected token to simulation', async ({
  page,
}) => {
  await page.getByRole('link', { name: 'Explore', exact: true }).click();
  await page.getByLabel('Search tokens and assets').fill('Circle');
  await page.getByLabel('Asset class', { exact: true }).selectOption('stock');
  const option = page.locator('#issuer-filter option').filter({ hasText: 'Ondo Assets' });
  await page
    .getByLabel('Issuer', { exact: true })
    .selectOption((await option.getAttribute('value'))!);
  await expect(page.locator('.explorer-table tbody tr')).toHaveCount(1);
  await expect(page.locator('.explorer-table')).toContainText('CRCLon');
  await page.getByRole('link', { name: 'Simulate', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'RWA token', exact: true })).toContainText(
    'CRCLon',
  );
  await expect(page.getByTestId('impact-underlying')).toContainText('Circle');
});
test('report export and public documentation show real provenance', async ({ page }) => {
  await page.locator('.full-breakdown>summary').click();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download report' }).click();
  const report = JSON.parse(await readFile((await (await downloading).path())!, 'utf8'));
  expect(report.result.after.totalValueUsd).toBeCloseTo(15000);
  expect(report.result.after.concentration.knownUnderlyingHhi).toBeCloseTo(0.44);
  expect(['live', 'cached']).toContain(report.source.state);
  await page.getByRole('link', { name: 'Data & API', exact: true }).click();
  await expect(page.getByTestId('actual-cmc-evidence')).toContainText('rwa_assets');
  await expect(page.locator('#evidence')).toContainText('200');
  await page.getByRole('link', { name: 'Methodology', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Calculation methodology' })).toBeVisible();
});
