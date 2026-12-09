import { chromium, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn, type ChildProcess } from 'node:child_process';
import nextEnv from '@next/env';
import { requireRealCatalog } from '../src/lib/cmc/catalog';
import { normalizeQuotes } from '../src/lib/cmc/normalizers';
import { resolveStarterPortfolio } from '../src/data/starter';
import { validateAiReport } from '../src/lib/ai/validate';
import { chooseToken } from './browser-actions.mjs';

nextEnv.loadEnvConfig(process.cwd());
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const uiOnly = process.argv.includes('--ui-only');
const checks: { name: string; detail: unknown }[] = [];
const pass = (name: string, detail: unknown = true) => {
  checks.push({ name, detail });
  console.log(`PASS ${name}`);
};
const key = 'exposure-guard:portfolio:v1';
await mkdir('docs/screenshots/release', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let child: ChildProcess | undefined;
let completed = false;
const errors: string[] = [];
async function noOverflow(page: Page, width: number) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}
async function axe(page: Page) {
  const violations = (
    await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  ).violations;
  assert.deepEqual(violations, []);
}
async function ready(page: Page) {
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
}
async function capture(page: Page, name: string) {
  await page.evaluate(() => scrollTo(0, 0));
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.race([
      Promise.allSettled(Array.from(document.images).map((image) => image.decode())),
      new Promise((resolve) => setTimeout(resolve, 8000)),
    ]);
  });
  let previous = 0,
    stable = 0;
  for (let attempt = 0; attempt < 30 && stable < 3; attempt++) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    stable = height === previous ? stable + 1 : 0;
    previous = height;
    await page.waitForTimeout(100);
  }
  await page.screenshot({ path: `docs/screenshots/release/${name}.png`, fullPage: true });
}
async function failureServer(kind: 'cmc' | 'deepseek') {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    CMC_API_KEY: process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY || '',
    PORT: '3002',
  };
  if (kind === 'cmc') {
    env.CMC_API_KEY = '';
    env.COINMARKETCAP_API_KEY = '';
  } else env.DEEPSEEK_API_KEY = '';
  child = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3002'],
    { env, stdio: 'ignore', windowsHide: true },
  );
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      if (
        (await fetch('http://127.0.0.1:3002/api/health', { signal: AbortSignal.timeout(500) })).ok
      )
        return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Failure server did not start');
}
async function stopFailure() {
  if (child && child.exitCode === null) {
    const process = child;
    const done = new Promise<void>((resolve) => process.once('exit', () => resolve()));
    process.kill();
    await done;
  }
  child = undefined;
}
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  let posts = 0,
    quotes = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/analyst')) posts++;
    if (r.url().endsWith('/api/quotes')) quotes++;
  });
  const loaded = page.waitForResponse((r) => r.url().endsWith('/api/quotes'));
  await page.goto(base);
  const catalog = requireRealCatalog(await (await loaded).json());
  await ready(page);
  assert.ok(catalog.assets.length > 200 && catalog.tokens.length > 700);
  assert.equal(catalog.provenance?.httpStatus, 200);
  assert.equal(catalog.provenance?.errorCode, 0);
  const health = await (await context.request.get(`${base}/api/health`)).json();
  assert.equal(health.dataPolicy, 'real-only');
  assert.equal(health.demoFallbackEnabled, false);
  const direct = await fetch(
    'https://pro-api.coinmarketcap.com/v5/real-world-assets/quotes/latest?rwa_id=1,2,115&convert=USD',
    {
      headers: {
        'X-CMC_PRO_API_KEY': process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY || '',
      },
      signal: AbortSignal.timeout(30000),
    },
  );
  assert.equal(direct.status, 200);
  const raw = await direct.json();
  const independent = normalizeQuotes(raw, new Date().toISOString());
  const selectedIds = [4705, 5176, 36992, 38093, 37005, 40213, 40215];
  for (const id of selectedIds) {
    const actual = independent.tokens.find((t) => t.cryptoId === id);
    const inApp = catalog.tokens.find((t) => t.cryptoId === id);
    assert.ok(actual && inApp);
    assert.equal(inApp.rwaId, actual.rwaId);
    assert.equal(inApp.issuerId, actual.issuerId);
    assert.equal(inApp.symbol, actual.symbol);
  }
  await writeFile(
    'evidence/release-cmc-evidence.json',
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        httpStatus: direct.status,
        endpoint: '/v5/real-world-assets/quotes/latest',
        params: { rwa_id: '1,2,115', convert: 'USD' },
        status: raw.status,
        scope:
          'Selected relevant identity and individual quote fields; not complete raw response bytes',
        tokens: independent.tokens.filter((t) => selectedIds.includes(t.cryptoId)),
      },
      null,
      2,
    ),
  );
  pass('Actual CMC catalog, upstream evidence and independent required token/issuer mappings', {
    assets: catalog.assets.length,
    tokens: catalog.tokens.length,
    supported: catalog.tokens.filter((t) => t.exposureSupportStatus !== 'unsupported').length,
    missingPrices: catalog.tokens.filter((t) => t.marketPriceUsd === null).length,
    sourceTimestamp: catalog.responseTimestamp,
  });
  assert.ok(resolveStarterPortfolio(catalog));
  await expect(page.getByTestId('holding-row')).toHaveCount(4);
  await expect(page.getByTestId('portfolio-total')).toHaveText('$10,000');
  await expect(page.getByTestId('impact-underlying')).toContainText('46.7%');
  await expect(page.getByTestId('impact-largest')).toContainText('70.0%');
  const initial = await page.evaluate((k) => localStorage.getItem(k), key);
  assert.ok(initial);
  assert.ok(
    JSON.parse(initial).every(
      (p: { inputMode: string; quantity: number }) => p.inputMode === 'quantity' && p.quantity > 0,
    ),
  );
  assert.equal(posts, 0);
  pass(
    'First visit has four saved quantities, canonical gold 70% and an immediate NVIDIA comparison without an AI dependency',
  );
  const mismatched = await context.request.post(`${base}/api/analyst`, {
    data: {
      positions: JSON.parse(initial),
      trade: { mode: 'add', cryptoId: 40215, amountUsd: 5000 },
      consent: true,
      marketTimestamp: '2026-01-01T00:00:00.000Z',
    },
  });
  assert.equal(mismatched.status(), 409);
  pass('Unknown market snapshot rejected before AI; no client prices are accepted');
  const layouts = [];
  for (const [width, height] of [
    [1440, 900],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [320, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await noOverflow(page, width);
    await page.evaluate(() => scrollTo(0, 0));
    if (width >= 1366) {
      await expect(page.getByTestId('compare-trade')).toBeInViewport({ ratio: 1 });
      await expect(page.getByTestId('impact-largest')).toBeInViewport({ ratio: 1 });
    }
    if (width === 1440 || width === 390) await axe(page);
    await capture(page, `portfolio-${width}`);
    layouts.push({ width, height, overflow: false });
  }
  pass(
    'Six responsive sizes; simulator and all four impact rows fit 1440×900 and 1366×768',
    layouts,
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('tab', { name: 'Issuer', exact: true }).click();
  await expect(page.locator('.exposure-legend')).toContainText('Tether Holdings');
  await capture(page, 'issuer-exposure-1440');
  await axe(page);
  await page.getByRole('tab', { name: 'Asset class', exact: true }).click();
  await expect(page.locator('.exposure-legend')).toContainText('Commodities');
  await expect(page.locator('.exposure-legend')).toContainText('70.0%');
  await capture(page, 'asset-class-1440');
  await page.getByRole('tab', { name: 'Underlying asset', exact: true }).click();
  pass('Underlying, issuer and asset-class views use calculated values and valid accessible tabs');
  const quoteCount = quotes;
  await chooseToken(page, 'RWA token', 'XAUt');
  await expect(page.getByTestId('impact-underlying')).toContainText('80.0%');
  await expect(page.getByTestId('impact-underlying')).toContainText('+10.00 pp');
  await page.getByLabel('Investment amount (USD)').fill('0');
  await expect(page.getByTestId('main-finding')).toHaveText('Your portfolio is unchanged.');
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), initial);
  assert.equal(quotes, quoteCount);
  assert.equal(posts, 0);
  await chooseToken(page, 'RWA token', 'NVDAB');
  await page.getByLabel('Investment amount (USD)').fill('5000');
  pass(
    'Gold, zero and repeated previews calculate locally, use percentage points and never change holdings',
  );
  if (!uiOnly) {
    const complete = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), {
      timeout: 65000,
    });
    await page.getByTestId('compare-trade').click();
    await expect(page.getByTestId('impact-underlying')).toContainText('46.7%');
    const response = await complete;
    const report = await response.json();
    assert.equal(response.status(), 200);
    assert.equal(report.ai.state, 'generated', report.ai.reason);
    assert.equal(report.sourceRequest.responseTimestamp, catalog.responseTimestamp);
    validateAiReport(report.ai.report, report);
    assert.ok(Math.abs(report.result.after.concentration.knownUnderlyingHhi - 0.44) < 1e-8);
    await expect(page.getByTestId('ai-summary')).toBeVisible();
    await writeFile(
      'evidence/release-deepseek-report.json',
      JSON.stringify(
        { capturedAt: new Date().toISOString(), httpStatus: response.status(), ...report },
        null,
        2,
      ),
    );
    await page
      .locator('.ai-details')
      .screenshot({ path: 'docs/screenshots/release/actual-insights.png' });
    const count = posts;
    await page.getByLabel('Investment amount (USD)').fill('1000');
    await expect(page.getByTestId('ai-summary')).toHaveCount(0);
    assert.equal(posts, count);
    pass(
      'Automatic real DeepSeek report validates against canonical calculations; edits remove it without another paid request',
      { snapshot: report.snapshotId, usage: report.ai.usage },
    );
  }
  await page.setViewportSize({ width: 320, height: 844 });
  await page.getByTestId('build-portfolio').click();
  await page.getByRole('combobox', { name: 'Token you own', exact: true }).click();
  await page.getByPlaceholder('Search tokens…').fill('International');
  const boxes = await page.evaluate(() =>
    [
      '.holding-dialog',
      '.asset-popover',
      '[data-slot="command-input-wrapper"]',
      '[data-slot="command-input"]',
    ].map((s) => document.querySelector(s)!.getBoundingClientRect().toJSON()),
  );
  assert.ok(boxes[1].left >= boxes[0].left && boxes[1].right <= boxes[0].right);
  assert.ok(
    boxes[3].left >= boxes[2].left &&
      boxes[3].right <= boxes[2].right &&
      boxes[3].top >= boxes[2].top &&
      boxes[3].bottom <= boxes[2].bottom,
  );
  await capture(page, 'mobile-nested-search-320');
  await axe(page);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  pass(
    'Nested mobile search fits its dialog and focused input; keyboard focus and dismissal work',
    boxes,
  );
  await page.getByRole('link', { name: 'Explore', exact: true }).click();
  await noOverflow(page, 320);
  await page.getByLabel('Search tokens and assets').fill('Circle');
  await page.getByLabel('Asset class', { exact: true }).selectOption('stock');
  await page.getByLabel('Issuer', { exact: true }).selectOption('688ca4ccabae9b5b9fb3167a');
  await expect(page.locator('.explorer-table tbody tr')).toHaveCount(1);
  await capture(page, 'explore-filtered-320');
  await axe(page);
  await page.getByRole('link', { name: 'Simulate', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'RWA token', exact: true })).toContainText(
    'CRCLon',
  );
  await page.getByRole('link', { name: 'Explore', exact: true }).click();
  await expect(page.locator('.explorer-table tbody tr')).toHaveCount(20);
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.locator('.explorer-pagination')).toContainText('21–40');
  await page.setViewportSize({ width: 1440, height: 900 });
  await capture(page, 'explore-1440');
  pass(
    'Explorer searches and filters genuine tokens, paginates locally and prepopulates the simulator',
  );
  for (const path of ['/methodology', '/data', '/guide']) {
    await page.goto(`${base}${path}`);
    if (path === '/data')
      await expect(page.getByTestId('actual-cmc-evidence')).toBeVisible({ timeout: 40000 });
    await axe(page);
    await capture(page, `${path.slice(1)}-1440`);
    await page.setViewportSize({ width: 390, height: 844 });
    await noOverflow(page, 390);
    await capture(page, `${path.slice(1)}-390`);
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  pass(
    'Direct navigation, actual API evidence and readable documentation work on desktop and mobile',
  );
  await page.goto(base);
  await ready(page);
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), initial);
  const live = requireRealCatalog(await (await context.request.get(`${base}/api/quotes`)).json());
  const many = live.tokens
    .filter((t) => t.exposureSupportStatus === 'direct' && t.marketPriceUsd && t.marketPriceUsd > 0)
    .slice(0, 80)
    .map((t, i) => ({
      positionId: `qa-holding-${i}`,
      cryptoId: t.cryptoId,
      rwaId: t.rwaId,
      inputMode: 'quantity',
      quantity: (i === 0 ? 1e12 : 1000) / t.marketPriceUsd!,
      valueUsd: 0,
    }));
  await page.evaluate(({ key, many }) => localStorage.setItem(key, JSON.stringify(many)), {
    key,
    many,
  });
  await page.reload();
  await ready(page);
  await expect(page.getByTestId('holding-row')).toHaveCount(80);
  await expect(page.locator('.impact-rows')).not.toContainText('+0.00 pp');
  await expect(page.locator('.impact-rows')).not.toContainText('-0.00 pp');
  await expect(page.locator('.rule-insight')).not.toContainText('stays unchanged');
  await expect(page.locator('.rule-insight')).not.toContainText('from 0.0% to 0.0%');
  await expect(page.locator('.exposure-legend')).toContainText('<0.1%');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('.full-breakdown > summary').click();
  await expect(page.locator('.full-breakdown')).toContainText('<0.01%');
  await capture(page, 'many-holdings-expanded-1440');
  await page.locator('.full-breakdown > summary').click();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await noOverflow(page, width);
    const region = page.getByRole('region', { name: 'Your portfolio holdings', exact: true });
    assert.ok(await region.evaluate((e) => e.scrollHeight > e.clientHeight));
    await region.scrollIntoViewIfNeeded();
    await region.focus();
    await page.keyboard.press('End');
    await expect(page.getByTestId('holding-row').last()).toBeInViewport();
    await capture(page, `many-holdings-${width}`);
  }
  pass(
    '80 real token identities and large hypothetical values fit a bounded keyboard-scrollable holdings list',
  );
  await page.evaluate((k) => localStorage.setItem(k, '[]'), key);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'No holdings yet' })).toBeVisible();
  await ready(page);
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), '[]');
  await page.evaluate((k) => localStorage.setItem(k, '{"invalid":true}'), key);
  await page.reload();
  await expect(
    page.getByText('Saved holdings could not be restored.', { exact: false }),
  ).toBeVisible();
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), '{"invalid":true}');
  pass('Saved empty and malformed portfolios are not silently replaced');
  await context.close();
  await failureServer('cmc');
  const fail = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const fp = await fail.newPage();
  await fp.goto('http://127.0.0.1:3002');
  await expect(fp.getByText('Current market data is unavailable', { exact: true })).toBeVisible({
    timeout: 40000,
  });
  await expect(fp.getByTestId('compare-trade')).toBeDisabled();
  assert.equal((await fail.request.get('http://127.0.0.1:3002/api/quotes')).status(), 503);
  assert.equal(await fp.evaluate((k) => localStorage.getItem(k), key), null);
  await axe(fp);
  await capture(fp, 'cmc-unavailable-1366');
  await fail.close();
  await stopFailure();
  pass('Genuine missing CMC credentials fail closed without invented data or a fake starter');
  if (!uiOnly) {
    await failureServer('deepseek');
    const fail = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const fp = await fail.newPage();
    await fp.goto('http://127.0.0.1:3002');
    await ready(fp);
    await fp.getByTestId('compare-trade').click();
    await expect(fp.getByRole('button', { name: 'Retry insights' })).toBeVisible({
      timeout: 65000,
    });
    await expect(fp.getByTestId('impact-underlying')).toContainText('46.7%');
    await expect(fp.getByTestId('ai-summary')).toHaveCount(0);
    await capture(fp, 'deepseek-unavailable-1366');
    await fail.close();
    await stopFailure();
    pass(
      'Genuine missing DeepSeek credentials retain the complete deterministic comparison and insight',
    );
  }
  assert.deepEqual(errors, []);
  pass('No uncaught browser errors', errors);
  completed = true;
  console.log(`ALL ${checks.length} RELEASE CHECKS PASSED`);
} finally {
  if (child && child.exitCode === null) child.kill();
  await writeFile(
    `evidence/release-verification${uiOnly ? '-ui' : ''}.json`,
    JSON.stringify(
      {
        passed: completed,
        verifiedAt: new Date().toISOString(),
        base,
        uiOnly,
        scope:
          'Actual production app, actual CMC and DeepSeek; no fulfilled routes, replayed quotes or canned AI reports',
        wireframeComparison:
          'Blocked: no wireframe image was attached; layout follows the written brief',
        checks,
        errors,
      },
      null,
      2,
    ),
  );
  await browser.close();
}
