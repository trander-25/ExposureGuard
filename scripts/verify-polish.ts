import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { normalizeQuotes } from '../src/lib/cmc/normalizers';
import { requireRealCatalog } from '../src/lib/cmc/catalog';
import { buildEvidenceBundle } from '../src/lib/ai/bundle';
import { chooseToken } from './browser-actions.mjs';
import { validateAiReport } from '../src/lib/ai/validate';

nextEnv.loadEnvConfig(process.cwd());
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const checks: unknown[] = [];
const pass = (name: string, detail: unknown = true) => {
  checks.push({ name, detail });
  console.log(`PASS ${name}`);
};
const key = 'exposure-guard:portfolio:v1';
await mkdir('docs/screenshots/polish', { recursive: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
});
const page = await context.newPage();
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
let aiRequests = 0,
  quoteRequests = 0;
page.on('request', (r) => {
  if (r.url().endsWith('/api/analyst')) aiRequests++;
  if (r.url().endsWith('/api/quotes')) quoteRequests++;
});
try {
  const catalog = requireRealCatalog(
    await (await context.request.get(`${base}/api/quotes`)).json(),
  );
  assert.ok(catalog.assets.length > 200);
  assert.ok(catalog.tokens.length > 700);
  const supported = catalog.tokens.filter((t) => t.exposureSupportStatus !== 'unsupported');
  assert.ok(supported.length > 200);
  const direct = await fetch(
    `https://pro-api.coinmarketcap.com/v5/real-world-assets/quotes/latest?rwa_id=${catalog.assets.map((a) => a.rwaId).join(',')}&convert=USD&skip_invalid=true`,
    {
      headers: {
        'X-CMC_PRO_API_KEY': process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY || '',
      },
      signal: AbortSignal.timeout(30000),
    },
  );
  assert.equal(direct.status, 200);
  const raw = await direct.json();
  const independently = normalizeQuotes(raw, new Date().toISOString());
  for (const t of catalog.tokens) {
    const actual = independently.tokens.find((a) => a.cryptoId === t.cryptoId);
    assert.ok(actual);
    assert.equal(t.rwaId, actual.rwaId);
    assert.equal(t.issuerId, actual.issuerId);
    assert.equal(t.name, actual.name);
    assert.equal(t.symbol, actual.symbol);
    // Quotes can move between requests. Nulls remain null and numbers come from individual tokens.
    assert.ok(t.marketPriceUsd === null || Number.isFinite(t.marketPriceUsd));
  }
  assert.ok(catalog.tokens.some((t) => t.marketPriceUsd === null));
  pass('Every catalog identity matches a fresh independent CMC response', {
    assets: catalog.assets.length,
    tokens: catalog.tokens.length,
    supported: supported.length,
    nullPrices: catalog.tokens.filter((t) => t.marketPriceUsd === null).length,
    message: catalog.message,
  });
  await page.goto(base);
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  assert.equal(aiRequests, 0);
  for (const width of [1440, 1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width >= 1280 ? 720 : 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width >= 1280) await expect(page.getByTestId('compare-trade')).toBeInViewport({ ratio: 1 });
    await page.screenshot({
      path: `docs/screenshots/polish/after-initial-${width}.png`,
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  const completed = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), {
    timeout: 65000,
  });
  await page.getByTestId('compare-trade').click();
  await expect(page.getByTestId('main-finding')).toHaveText('You already invest in NVIDIA.');
  const response = await completed;
  const report = await response.json();
  assert.equal(response.status(), 200);
  assert.equal(report.ai.state, 'generated', report.ai.reason);
  validateAiReport(report.ai.report, report);
  await expect(page.getByTestId('ai-summary')).toBeVisible();
  await writeFile('evidence/polish-real-insights.json', JSON.stringify(report, null, 2));
  assert.equal(aiRequests, 1);
  pass('One Analyze impact action automatically generates a validated real DeepSeek report', {
    snapshot: report.snapshotId,
    usage: report.ai.usage,
  });
  for (const width of [1440, 1280, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width >= 1280 ? 720 : 844 });
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width >= 1280) await expect(page.getByTestId('compare-trade')).toBeInViewport({ ratio: 1 });
    await page.screenshot({
      path: `docs/screenshots/polish/after-result-${width}.png`,
      fullPage: true,
    });
  }
  const violations = (
    await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  ).violations;
  assert.deepEqual(violations, []);
  pass('Six responsive widths including 320px, with actual results and accessibility checks');
  await page.getByRole('combobox', { name: 'Asset or token', exact: true }).click();
  const options = page.getByRole('option');
  assert.ok((await options.count()) <= 40);
  await page.getByRole('button', { name: 'Next tokens', exact: true }).click();
  await expect(page.locator('.search-pagination')).toContainText('41–80');
  const beforeSearch = quoteRequests;
  await page.getByPlaceholder('Search tokens…').fill('Amazon');
  await expect(page.getByRole('option').first()).toBeVisible();
  await expect(page.locator('.asset-popover')).toContainText('AMZN');
  assert.equal(quoteRequests, beforeSearch);
  await page.keyboard.press('Escape');
  pass('Search and pagination use the full real catalog locally, bounded to 40 options per page');
  await page.getByTestId('build-portfolio').click();
  await expect(page.getByRole('dialog', { name: 'Add holding', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Token you own', exact: true }).click();
  await page.getByPlaceholder('Search tokens…').fill('International');
  const [dialog, popup, header, input] = await page.evaluate(() =>
    [
      '.portfolio-dialog',
      '.asset-popover',
      '[data-slot="command-input-wrapper"]',
      '[data-slot="command-input"]',
    ].map((s) => {
      const r = document.querySelector(s)!.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    }),
  );
  const bounds = { dialog, popup, header, input };
  assert.ok(
    bounds.popup.left >= bounds.dialog.left && bounds.popup.right <= bounds.dialog.right,
    JSON.stringify(bounds),
  );
  assert.ok(
    bounds.input.left >= bounds.header.left &&
      bounds.input.right <= bounds.header.right &&
      bounds.input.top >= bounds.header.top &&
      bounds.input.bottom <= bounds.header.bottom,
    JSON.stringify(bounds),
  );
  await page.screenshot({
    path: 'docs/screenshots/polish/after-nested-search-320.png',
    fullPage: true,
  });
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  pass('Mobile nested search and its focused input remain inside their containers', bounds);
  await page.getByLabel('Investment amount (USD)').fill('1000');
  await expect(page.getByTestId('ai-summary')).toHaveCount(0);
  assert.equal(aiRequests, 1);
  pass('Editing removes old insights and sends no extra AI request');
  const longest = [...supported].sort(
    (a, b) =>
      catalog.assets.find((x) => x.rwaId === b.rwaId)!.name.length -
      catalog.assets.find((x) => x.rwaId === a.rwaId)!.name.length,
  )[0];
  await chooseToken(page, 'Asset or token', longest.symbol);
  const trigger = page.getByRole('combobox', { name: 'Asset or token', exact: true });
  assert.ok(await trigger.evaluate((e) => e.scrollHeight <= e.clientHeight + 1));
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.screenshot({
    path: 'docs/screenshots/polish/after-long-token-320.png',
    fullPage: true,
  });
  await chooseToken(page, 'Asset or token', 'NVDAon');
  await page.getByRole('button', { name: 'Data sources', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Data sources & details' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.screenshot({ path: 'docs/screenshots/polish/after-sources-320.png', fullPage: true });
  assert.deepEqual(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
    [],
  );
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 640, height: 360 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(640);
  await page.screenshot({ path: 'docs/screenshots/polish/after-reflow-640.png', fullPage: true });
  pass('Longest real asset label, mobile sources and 200% reflow equivalent remain contained', {
    symbol: longest.symbol,
  });

  const positions = supported
    .filter((t) => t.exposureSupportStatus === 'direct')
    .slice(0, 80)
    .map((t, i) => ({
      positionId: `actual-${i}`,
      cryptoId: t.cryptoId,
      rwaId: t.rwaId,
      valueUsd: i === 0 ? 1e12 : 1000,
    }));
  await page.evaluate(
    ({ key, positions }) => localStorage.setItem(key, JSON.stringify(positions)),
    { key, positions },
  );
  await page.reload();
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await expect(page.getByTestId('holding-row')).toHaveCount(80);
  assert.ok(
    await page
      .locator('.allocation-strip')
      .evaluate(
        (e) =>
          Math.max(...Array.from(e.children).map((child) => child.getBoundingClientRect().width)) /
            e.clientWidth >
          0.99,
      ),
  );

  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const region = page.getByRole('region', { name: 'Your portfolio holdings', exact: true });
    assert.ok(await region.evaluate((e) => e.scrollHeight > e.clientHeight));
    await region.focus();
    await page.keyboard.press('End');
    await expect(page.getByTestId('holding-row').last()).toBeInViewport();
    if (width >= 1280) await expect(page.getByTestId('compare-trade')).toBeInViewport({ ratio: 1 });
    await page.screenshot({
      path: `docs/screenshots/polish/after-80-holdings-${width}.png`,
      fullPage: true,
    });
  }
  await page.getByRole('button', { name: 'Edit portfolio', exact: true }).click();
  await expect(page.locator('.managed-row')).toHaveCount(80);
  assert.ok(
    await page.locator('.managed-holdings').evaluate((e) => e.scrollHeight > e.clientHeight),
  );
  await page.keyboard.press('Escape');
  const bundle = buildEvidenceBundle(
    positions,
    { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
    catalog,
  );
  assert.ok(JSON.stringify(bundle.context).length < 64000);
  pass(
    '80 genuine token identities render in bounded keyboard-scrollable portfolios; large numbers fit and AI context remains bounded',
    { contextCharacters: JSON.stringify(bundle.context).length },
  );
  assert.deepEqual(errors, []);
  pass('No browser runtime errors', errors);
} finally {
  await writeFile(
    'evidence/polish-verification.json',
    JSON.stringify({ capturedAt: new Date().toISOString(), checks }, null, 2),
  );
  await browser.close();
}
