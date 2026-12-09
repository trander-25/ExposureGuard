import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { catalogFixture } from '../fixtures/catalog';
test.beforeEach(async ({ page }) => {
  await page.route('**/api/quotes', (route) => route.fulfill({ json: catalogFixture() }));
});

test('exported impact report includes the calculation and source state', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load example portfolio' }).first().click();
  await page.getByRole('button', { name: 'Analyze transaction' }).click();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export report' }).click();
  const file = await downloaded;
  const exported = JSON.parse(await readFile((await file.path())!, 'utf8'));
  expect(exported.after.totalValueUsd).toBe(12000);
  expect(exported.sources.dataState).toBe('live');
  expect(exported.sources.etfAsOf).toBe('2026-12-07');
  expect(exported.assumptions.length).toBeGreaterThan(0);
  expect(
    exported.after.underlyingAllocation.find((r: { id: string }) => r.id === 'rwa:2').valueUsd,
  ).toBeCloseTo(6202.8);
});
test('purchase and replacement explain different asset and issuer effects', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('behind every token');
  await page.getByRole('button', { name: 'Load example portfolio' }).first().click();
  await page.getByRole('button', { name: 'Analyze transaction' }).click();
  await expect(page.locator('#impact')).toContainText('51.69%');
  await expect(page.locator('#impact')).toContainText('+9.66 pp');
  await expect(page.locator('#impact')).toContainText('50.00%');
  await page.getByRole('button', { name: 'Replace position', exact: true }).click();
  await page.getByRole('button', { name: 'Analyze transaction' }).click();
  await expect(page.locator('#impact')).toContainText('Same underlying exposure');
  await expect(page.locator('#impact')).toContainText('60.00%');
  await expect(page.locator('#impact')).toContainText('$10,000');
  await page.getByLabel('Amount to replace (USD)').fill('1000');
  await expect(page.getByRole('status').filter({ hasText: 'Trade inputs changed' })).toBeVisible();
  await page.getByRole('button', { name: 'Analyze transaction' }).click();
  await expect(page.locator('#impact')).toContainText('50.00%');
});
test('portfolio builder searches, adds, edits, removes and persists positions', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Build my portfolio' }).click();
  const addForm = page.locator('.add-form');
  await addForm.getByLabel('Search underlying asset or token').fill('Apple');
  await addForm.getByLabel('Position token', { exact: true }).selectOption('38037');
  await addForm.getByLabel('Position value (USD)').fill('1500');
  await addForm.getByRole('button', { name: 'Add to portfolio' }).click();
  await expect(page.getByLabel('USD value for AAPLon')).toHaveValue('1500');
  await page.getByLabel('USD value for AAPLon').fill('1700');
  await page.getByLabel('USD value for AAPLon').press('Tab');
  await expect(page.locator('.portfolio-summary')).toContainText('$1,700');
  await page.reload();
  await expect(page.getByLabel('USD value for AAPLon')).toHaveValue('1700');
  await page.getByRole('button', { name: 'Remove AAPLon' }).click();
  await expect(page.locator('.empty-portfolio')).toBeVisible();
});
test('evidence, allocation tabs and contribution breakdown are usable', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load example portfolio' }).first().click();
  await page.locator('#explorer summary').filter({ hasText: 'NVDA' }).click();
  await expect(page.locator('#explorer')).toContainText('SPYon · indirect');
  await expect(page.locator('#explorer')).toContainText('$202.80');
  await page.getByRole('tab', { name: 'By issuer' }).click();
  await expect(page.locator('#allocation-view')).toContainText('Ondo Assets');
  await page.getByRole('tab', { name: 'By token', exact: true }).click();
  await expect(page.locator('#allocation-view')).toContainText('NVDAX');
  await page.locator('#evidence > details > summary').click();
  await expect(page.locator('#evidence')).toContainText('38067');
  await expect(page.locator('#evidence')).toContainText('2026-12-07');
  await expect(page.locator('#evidence')).toContainText('64.21%');
  await page.getByRole('link', { name: 'Read full methodology' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Follow the exposure.');
});
test('unavailable API and malformed saved data recover without hiding limitations', async ({
  page,
}) => {
  await page.route('**/api/quotes', (route) =>
    route.fulfill({ status: 503, json: { error: 'CMC data unavailable (HTTP_401).' } }),
  );
  await page.addInitScript(() => localStorage.setItem('exposure-guard:portfolio:v1', '{bad-json'));
  await page.goto('/');
  await expect(page.locator('.data-strip')).toContainText('CMC unavailable');
  await expect(page.getByRole('status').filter({ hasText: 'HTTP_401' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Analyze transaction' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Load example portfolio' }).first()).toBeDisabled();
  await expect(page.locator('#impact')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Retry market data' })).toBeVisible();
});
test('layout stays within the viewport and there are no client runtime errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Load example portfolio' }).first().click();
  await page.getByRole('button', { name: 'Analyze transaction' }).click();
  await expect(page.locator('#impact')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  expect(errors).toEqual([]);
});
test('@live backend routes validate parameters, cache a batch and return safe metadata', async ({
  request,
}) => {
  expect((await request.get('/api/quotes?ids=999999')).status()).toBe(400);
  expect((await request.get('/api/quotes?url=https://example.com')).status()).toBe(400);
  expect((await request.get('/api/assets?q=' + 'x'.repeat(81))).status()).toBe(400);
  const health = await (await request.get('/api/health')).json();
  expect(health.status).toBe('ok');
  expect(Object.keys(health)).not.toContain('apiKey');
  const response = await request.get('/api/quotes?ids=2,86');
  expect(response.ok()).toBe(true);
  const body = await response.json();
  expect(body.tokens.some((t: { cryptoId: number }) => t.cryptoId === 38067)).toBe(true);
  const second = await (await request.get('/api/quotes?ids=2,86')).json();
  expect(second.state).toBe('cached');
  expect(second.retrievedAt).toBe(body.retrievedAt);
  const map = await request.get('/api/assets?q=NVIDIA');
  expect(map.ok()).toBe(true);
  const mapped = await map.json();
  expect(mapped.assets.some((a: { rwaId: number }) => a.rwaId === 2)).toBe(true);
});
