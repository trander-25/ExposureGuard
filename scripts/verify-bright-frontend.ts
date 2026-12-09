import { chromium, expect as baseExpect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import nextEnv from '@next/env';
import { requireRealCatalog } from '../src/lib/cmc/catalog';
import { normalizeQuotes, supportedTokens } from '../src/lib/cmc/normalizers';
import { resolveStarterPortfolio } from '../src/data/starter';
import { validateAiReport } from '../src/lib/ai/validate';
import { chooseToken } from './browser-actions.mjs';

nextEnv.loadEnvConfig(process.cwd());
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const noAi = process.argv.includes('--no-ai');
const expect = baseExpect.configure({ timeout: 35000 });
const checks: { name: string; detail: unknown }[] = [];
const record = (name: string, detail: unknown = true) => {
  checks.push({ name, detail });
  console.log(`PASS ${name}`);
};
const save = async (name: string, data: unknown) =>
  writeFile(`evidence/${name}.json`, JSON.stringify(data, null, 2));
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);
const key = 'exposure-guard:portfolio:v1';
const nameKey = 'exposure-guard:portfolio-name:v1';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let child: ChildProcess | undefined;
const errors: string[] = [];
async function axe(page: Page) {
  assert.deepEqual(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
    [],
  );
}
async function edit(page: Page) {
  await page.getByRole('button', { name: 'Edit portfolio', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Edit portfolio' })).toBeVisible();
}
async function close(page: Page) {
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
async function visibleInViewport(page: Page, selector: string) {
  const box = await page.locator(selector).boundingBox();
  assert.ok(box, selector);
  assert.ok(
    box.y >= 0 && box.y + box.height <= page.viewportSize()!.height,
    `${selector} below fold: ${JSON.stringify(box)}`,
  );
  return box;
}
async function ready(page: Page) {
  await expect(page.getByTestId('compare-trade')).toBeEnabled();
}
try {
  await mkdir('docs/screenshots', { recursive: true });
  await mkdir('evidence', { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  let aiRequests = 0,
    quoteRequests = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/analyst')) aiRequests++;
    if (r.url().endsWith('/api/quotes')) quoteRequests++;
  });
  const loaded = page.waitForResponse((r) => r.url().endsWith('/api/quotes'));
  await page.goto(base);
  const catalog = requireRealCatalog(await (await loaded).json());
  await ready(page);
  const health = await (await context.request.get(`${base}/api/health`)).json();
  assert.equal(health.dataPolicy, 'real-only');
  assert.equal(health.demoFallbackEnabled, false);
  record('Production real-only backend and current CMC data', {
    state: catalog.state,
    retrievedAt: catalog.retrievedAt,
  });
  const direct = await fetch(
    'https://pro-api.coinmarketcap.com/v5/real-world-assets/quotes/latest?rwa_id=1,2,3,7,14,86&convert=USD',
    {
      headers: {
        'X-CMC_PRO_API_KEY': process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY || '',
      },
      signal: AbortSignal.timeout(30000),
    },
  );
  assert.equal(direct.status, 200);
  const independently = requireRealCatalog(
    normalizeQuotes(await direct.json(), new Date().toISOString()),
  );
  for (const [id, rule] of Object.entries(supportedTokens)) {
    const t = catalog.tokens.find((t) => t.cryptoId === Number(id));
    const actual = independently.tokens.find((t) => t.cryptoId === Number(id));
    assert.ok(t && actual);
    assert.equal(t.rwaId, actual.rwaId);
    assert.equal(t.issuerId, actual.issuerId);
    assert.equal(t.rwaId, rule.rwaId);
    assert.equal(t.issuerId, rule.issuerId);
  }
  record('Ten reviewed token, asset and issuer mappings match an independent actual CMC request');
  await expect(page.getByTestId('portfolio-total')).toHaveText('$10,000');
  await expect(page.getByTestId('holding-row')).toHaveCount(3);
  await expect(page.getByRole('table', { name: 'Portfolio holdings' })).toContainText('NVIDIA');
  await expect(page.getByRole('combobox', { name: 'Asset or token', exact: true })).toContainText(
    'NVDAon',
  );
  await expect(page.getByLabel('Investment amount (USD)')).toHaveValue('2000');
  assert.equal(
    await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme),
    'light',
  );
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  record(
    'First visit initializes the real-verified starter; familiar assets lead; dark OS preference still gets light mode',
  );
  const typography = await page.evaluate(() => ({
    body: getComputedStyle(document.body).fontSize,
    heading: getComputedStyle(document.querySelector('h1')!).fontSize,
    value: getComputedStyle(document.querySelector('[data-testid="portfolio-total"]')!).fontSize,
    input: getComputedStyle(document.querySelector('#trade-amount')!).fontSize,
    button: getComputedStyle(document.querySelector('[data-testid="compare-trade"]')!).fontSize,
    font: getComputedStyle(document.body).fontFamily,
  }));
  assert.equal(typography.body, '16px');
  assert.equal(typography.heading, '32px');
  assert.equal(typography.value, '36px');
  assert.equal(typography.input, '16px');
  assert.equal(typography.button, '15px');
  assert.match(typography.font, /Inter/);
  record('Centralized readable Inter typography measured in the actual browser', typography);
  const layouts = [];
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1366, height: 768 },
    { width: 1280, height: 720 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.reload();
    await ready(page);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBe(viewport.width);
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `docs/screenshots/bright-initial-${viewport.width}.png` });
    const boxes: Record<string, unknown> = {};
    if (viewport.width >= 1280) {
      for (const selector of [
        'h1',
        '[data-testid="portfolio-total"]',
        '[data-testid="holding-row"]:last-child',
        '.investment-fields .token-combobox',
        '#trade-amount',
        '[data-testid="compare-trade"]',
      ])
        boxes[selector] = await visibleInViewport(page, selector);
      await page.getByTestId('include-ai').check();
      await visibleInViewport(page, '[data-testid="compare-trade"]');
      await page.getByTestId('include-ai').uncheck();
    }
    await page.getByTestId('compare-trade').click();
    await expect(page.getByTestId('main-finding')).toHaveText('You already invest in NVIDIA.');
    await expect(page.getByTestId('asset-impact-value')).toContainText('41.7%');
    if (viewport.width >= 1280) {
      assert.equal(await page.evaluate(() => scrollY), 0);
      boxes.finding = await visibleInViewport(page, '[data-testid="main-finding"]');
      boxes.metrics = await visibleInViewport(page, '.impact-metrics');
      await visibleInViewport(page, '[data-testid="compare-trade"]');
    } else await expect(page.getByTestId('main-finding')).toBeInViewport();
    await page.mouse.move(0, 0);
    await page.screenshot({ path: `docs/screenshots/bright-result-${viewport.width}.png` });
    if ([1440, 390, 320].includes(viewport.width)) await axe(page);
    layouts.push({ viewport, boxes, overflow: false });
  }
  record(
    'Six viewports: default controls and result share the desktop fold, no desktop auto-scroll, normal mobile reflow',
    layouts,
  );
  record('Desktop and mobile axe WCAG 2/2.1/2.2 checks pass on actual current comparison');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByRole('tab', { name: 'By issuer', exact: true }).click();
  await expect(page.locator('.comparison-chart')).toContainText('Ondo Assets');
  await page.getByRole('tab', { name: 'By asset', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'By issuer', exact: true })).toBeFocused();
  await page.getByRole('tab', { name: 'By asset', exact: true }).click();
  await page.locator('.exact-values > summary').click();
  await expect(page.getByRole('table').filter({ hasText: 'Change (pp)' })).toContainText('41.67%');
  await page.locator('.exact-values > summary').click();
  record(
    'Accessible asset/issuer tabs, keyboard navigation, exact-value table and consistent percentage charts',
  );
  const quoteCount = quoteRequests;
  await page.getByRole('combobox', { name: 'Asset or token', exact: true }).click();
  await page.getByPlaceholder('Search token, asset or issuer…').fill('Apple');
  await expect(page.getByRole('option')).toHaveCount(2);
  await axe(page);
  await page.screenshot({ path: 'docs/screenshots/bright-token-search.png' });
  await page.getByPlaceholder('Search token, asset or issuer…').press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('combobox', { name: 'Asset or token', exact: true })).toContainText(
    'AAPLon',
  );
  await page.getByRole('combobox', { name: 'Asset or token', exact: true }).click();
  await page.getByPlaceholder('Search token, asset or issuer…').fill('no-such-asset');
  await expect(
    page.getByText('No matches. Try NVIDIA, Tesla, Apple, Microsoft, SPY or gold.'),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('combobox', { name: 'Asset or token', exact: true })).toBeFocused();
  assert.equal(quoteRequests, quoteCount);
  record(
    'Grouped asset/token/issuer search, keyboard selection, no-results recovery and focus restoration without CMC calls per search',
  );
  await chooseToken(page, 'Asset or token', 'NVDAon');
  await page.getByLabel('Investment amount (USD)').fill('1000');
  await expect(page.getByTestId('asset-impact-value')).toContainText('36.4%');
  await expect(page.locator('.result-state')).toHaveText('Live preview');
  await expect(page.getByTestId('ai-summary')).toHaveCount(0);
  assert.equal(aiRequests, 0);
  record(
    'Validated deterministic preview updates immediately on edits without submission, stale insights or AI requests',
  );
  await edit(page);
  await axe(page);
  await page.getByLabel('USD value for NVDAX').fill('3100');
  await page.getByLabel('USD value for NVDAX').press('Tab');
  await close(page);
  await expect(page.getByRole('button', { name: 'Edit portfolio', exact: true })).toBeFocused();
  await expect(page.getByTestId('portfolio-total')).toHaveText('$10,100');
  await page.reload();
  await ready(page);
  await edit(page);
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3100');
  record(
    'Edit dialog, focus restoration, actual saved portfolio persistence and no automatic reinitialization',
  );
  await page.getByRole('button', { name: 'Clear portfolio', exact: true }).click();
  await close(page);
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).toBe('[]');
  await page.reload();
  await expect(page.getByTestId('build-portfolio')).toBeEnabled();
  await expect(page.getByTestId('holding-row')).toHaveCount(0);
  await expect(page.getByTestId('compare-trade')).toBeDisabled();
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), '[]');
  record('Deliberately empty saved portfolio remains empty after refresh');
  await page.getByTestId('build-portfolio').click();
  await chooseToken(page, 'Token you own', 'PAXG');
  await page.getByLabel('Value or quantity').selectOption('quantity');
  await page.getByLabel('Number of tokens', { exact: true }).fill('2');
  await page.getByTestId('save-holding').click();
  await expect(page.getByLabel('Quantity for PAXG')).toHaveValue('2');
  await close(page);
  const current = requireRealCatalog(
    await (await context.request.get(`${base}/api/quotes`)).json(),
  );
  const gold = current.tokens.find((t) => t.cryptoId === 4705)!;
  assert.ok(gold.marketPriceUsd);
  await expect(page.getByTestId('portfolio-total')).toHaveText(
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(2 * gold.marketPriceUsd),
  );
  await page.reload();
  await ready(page);
  await edit(page);
  await expect(page.getByLabel('Quantity for PAXG')).toHaveValue('2');
  record('Manual quantity holding uses its actual individual CMC quote and survives refresh', {
    price: gold.marketPriceUsd,
    timestamp: gold.sourceTimestamp,
  });
  await page.getByTestId('try-example').click();
  await expect(page.locator('.portfolio-name')).toHaveText('Starter portfolio');
  await page.getByRole('button', { name: 'Undo', exact: true }).first().click();
  await expect(page.getByLabel('Quantity for PAXG')).toHaveValue('2');
  await expect(page.locator('.portfolio-name')).toHaveText('Portfolio');
  await page.getByTestId('try-example').click();
  await page.getByRole('button', { name: 'Remove NVDAX', exact: true }).click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo', exact: true }).first().click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await close(page);
  record('Add, reset and removal are reversible with portfolio name preserved');
  await page.evaluate(
    ({ key, nameKey }) => {
      const saved = JSON.parse(localStorage.getItem(key)!);
      saved[0].valueUsd = 4321;
      localStorage.setItem(key, JSON.stringify([saved[0]]));
      localStorage.removeItem(nameKey);
    },
    { key, nameKey },
  );
  await page.reload();
  await ready(page);
  await expect(page.locator('.portfolio-name')).toHaveText('Saved portfolio');
  await expect(page.getByTestId('portfolio-total')).toHaveText('$4,321');
  await page.evaluate((k) => localStorage.setItem(k, '{invalid'), key);
  await page.reload();
  await expect(page.getByTestId('build-portfolio')).toBeEnabled();
  await expect(page.locator('body')).toContainText('Saved holdings could not be restored');
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), '{invalid');
  await edit(page);
  await page.getByTestId('try-example').click();
  await close(page);
  await expect(page.locator('body')).not.toContainText('Saved holdings could not be restored');
  record('Older storage and malformed saved content are protected until an explicit user reset');
  await page.getByTestId('compare-trade').click();
  await page.getByRole('button', { name: 'Data sources', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Data sources & details' })).toContainText(
    '/v5/real-world-assets/quotes/latest',
  );
  await axe(page);
  await page.getByRole('tab', { name: 'Relationships', exact: true }).click();
  await page.getByRole('button', { name: 'Backed Assets', exact: true }).click();
  await expect(page.getByRole('table', { name: undefined }).last()).toContainText('NVDAX');
  await expect(page.getByRole('table').last()).toContainText('TSLAX');
  await page.getByRole('tab', { name: 'Allocation', exact: true }).click();
  await page.getByLabel('Group holdings').selectOption('category');
  await expect(page.locator('#supporting-evidence')).toContainText('stock');
  await page.getByRole('tab', { name: 'Calculations', exact: true }).click();
  await expect(page.locator('#supporting-evidence')).toContainText('0.3800');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download report', exact: true }).click();
  const exported = JSON.parse(await readFile((await (await downloaded).path())!, 'utf8'));
  assert.equal(exported.after.totalValueUsd, 12000);
  assert.ok(['live', 'cached'].includes(exported.sources.dataState));
  assert.equal(exported.sources.etfAsOf, '2026-12-07');
  await page.screenshot({ path: 'docs/screenshots/bright-evidence-sheet.png' });
  await close(page);
  record(
    'Professional sources sheet preserves relationships, category allocation, concentration, actual source IDs and exported provenance',
  );
  await page.getByRole('button', { name: 'Switch a holding', exact: true }).click();
  await page.getByLabel('Position to reduce').selectOption('ai-nvidia');
  await page.getByTestId('compare-trade').click();
  await expect(page.getByTestId('asset-impact-value')).toContainText('30.0%');
  await expect(page.locator('.impact-metrics')).toContainText('$10,000');
  record('Replacement uses the original financial engine and preserves same-asset allocation');
  await page.getByRole('button', { name: 'Data sources', exact: true }).click();
  await page.getByRole('tab', { name: 'Calculations', exact: true }).click();
  await page.getByTestId('load-etf-example').click();
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('.coverage-warning')).toContainText('72.76%');
  await expect(page.locator('.coverage-warning')).toContainText('$2,723.60');
  await page.screenshot({ path: 'docs/screenshots/bright-partial-etf.png' });
  record('Partial dated SPY look-through remains explicit rather than inventing missing exposure');
  const starter = resolveStarterPortfolio(catalog)!;
  const alternative = resolveStarterPortfolio({
    ...catalog,
    tokens: catalog.tokens.filter((t) => t.cryptoId !== 38093),
  })!;
  const destination = catalog.tokens.find((t) => t.cryptoId === alternative.proposedCryptoId)!;
  assert.notEqual(destination.cryptoId, 38093);
  assert.ok(alternative.positions.some((p) => p.rwaId === destination.rwaId));
  record('Preferred-wrapper fallback uses only available same-underlying tokens from actual CMC');
  await page.evaluate(
    ({ key, nameKey, positions }) => {
      localStorage.setItem(
        key,
        JSON.stringify(
          Array.from({ length: 12 }, (_, i) => ({
            ...positions[i % positions.length],
            positionId: `user-holding-${i}`,
            valueUsd: 500,
          })),
        ),
      );
      localStorage.setItem(nameKey, 'Saved portfolio');
    },
    { key, nameKey, positions: starter.positions },
  );
  await page.reload();
  await ready(page);
  await expect(page.getByTestId('holding-row')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Edit portfolio', exact: true })).toContainText(
    'View all (12)',
  );
  await visibleInViewport(page, '[data-testid="compare-trade"]');
  await edit(page);
  await expect(page.locator('.managed-row')).toHaveCount(12);
  await page.getByTestId('try-example').click();
  await close(page);
  record(
    'Many holdings use a three-row preview and working full management dialog while the main action remains visible',
  );
  const zoom = await browser.newContext({
    viewport: { width: 640, height: 360 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const zoomPage = await zoom.newPage();
  await zoomPage.goto(base);
  await ready(zoomPage);
  await zoomPage.getByTestId('compare-trade').click();
  await expect(zoomPage.getByTestId('main-finding')).toBeInViewport();
  assert.equal(
    await zoomPage.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    false,
  );
  await zoomPage.screenshot({ path: 'docs/screenshots/bright-zoom-200.png' });
  await zoom.close();
  record('200% zoom-equivalent reflow retains controls and readable results', {
    physical: '1280x720',
    css: '640x360',
    density: 2,
    method: 'Reflow equivalent, not manual browser toolbar zoom',
  });
  const help = await context.newPage();
  await help.goto(`${base}/guide`);
  await axe(help);
  const devCopy = /\b(hackathon|prototype|demo mode|MVP|developer notes|P0|P1|P2)\b/i;
  assert.doesNotMatch(await help.locator('body').innerText(), devCopy);
  await help.goto(`${base}/methodology`);
  assert.doesNotMatch(await help.locator('body').innerText(), devCopy);
  await help.close();
  record(
    'Working English help and methodology stay secondary and contain no development/pitch language',
  );
  assert.equal(aiRequests, 0);
  record('All ordinary actions above made zero AI requests');
  if (!noAi) {
    await page.evaluate(() => scrollTo(0, 0));
    await page.getByTestId('include-ai').check();
    const completed = page.waitForResponse(
      (r) => r.url().endsWith('/api/analyst') && r.request().method() === 'POST',
      { timeout: 65000 },
    );
    await page.getByTestId('compare-trade').click();
    await expect(page.getByTestId('ai-pending')).toBeVisible();
    await expect(page.getByTestId('asset-impact-value')).toContainText('41.7%');
    await page
      .locator('#ai-analyst')
      .screenshot({ path: 'docs/screenshots/bright-ai-loading.png' });
    const response = await completed;
    const report = await response.json();
    await save('bright-frontend-ai', {
      capturedAt: new Date().toISOString(),
      httpStatus: response.status(),
      ...report,
    });
    assert.equal(response.status(), 200);
    assert.equal(report.ai.state, 'generated', report.ai.reason);
    validateAiReport(report.ai.report, report);
    near(
      report.result.after.underlyingAllocation.find((r: { id: string }) => r.id === 'rwa:2')
        .weightPercent,
      (5000 / 12000) * 100,
    );
    await expect(page.getByTestId('ai-summary')).toBeVisible();
    const sentences = await page
      .getByTestId('ai-summary')
      .evaluate(
        (el) =>
          [
            ...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(
              (el as HTMLElement).innerText || '',
            ),
          ].filter((part) => part.segment.trim()).length,
      );
    assert.ok(sentences <= 4, `Default insights have ${sentences} sentences`);
    await axe(page);
    await page.locator('#impact').screenshot({ path: 'docs/screenshots/bright-ai-success.png' });
    record(
      'Actual DeepSeek Flash success: deterministic result appears first; report schema, owned citations and calculations validate',
      { snapshot: report.snapshotId, usage: report.ai.usage },
    );
    await page.getByTestId('insight-sources').click();
    await expect(page.locator('#ai-evidence-detail')).toContainText(report.snapshotId);
    await axe(page);
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    const count = aiRequests;
    await page.getByLabel('Investment amount (USD)').fill('1000');
    await expect(page.getByTestId('ai-summary')).toHaveCount(0);
    await expect(page.getByTestId('asset-impact-value')).toContainText('36.4%');
    assert.equal(aiRequests, count);
    record('Editing invalidates insights immediately without a silent paid request');
    await chooseToken(page, 'Asset or token', 'AAPLX');
    await page.getByLabel('Investment amount (USD)').fill('2000');
    const aborted = page.waitForEvent('requestfailed', {
      predicate: (r) => r.url().endsWith('/api/analyst'),
      timeout: 15000,
    });
    await page.getByTestId('compare-trade').click();
    await expect(page.getByTestId('ai-pending')).toBeVisible();
    await page.getByLabel('Investment amount (USD)').fill('1500');
    await aborted;
    await expect(page.getByTestId('ai-summary')).toHaveCount(0);
    await expect(page.getByTestId('asset-impact-value')).toContainText('13.0%');
    record(
      'Changing inputs aborts an actual pending browser request and prevents an old insight response replacing the new preview',
    );
    const appleDone = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), {
      timeout: 65000,
    });
    await page.getByTestId('compare-trade').click();
    const apple = await (await appleDone).json();
    assert.equal(apple.ai.state, 'generated', apple.ai.reason);
    validateAiReport(apple.ai.report, apple);
    assert.equal(apple.result.after.uniqueUnderlyingCount, 4);
    assert.equal(apple.result.after.uniqueIssuerCount, 2);
    await save('bright-frontend-apple', { capturedAt: new Date().toISOString(), ...apple });
    record('Second actual Flash scenario: new asset through an existing issuer');
    const native = await context.request.post(`${base}/api/analyst`, {
      data: {
        positions: starter.positions,
        trade: { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
        objective: 'underlying-overlap',
        investigate: true,
        consent: true,
      },
      timeout: 65000,
    });
    assert.equal(native.status(), 200);
    const researched = await native.json();
    await save('bright-frontend-native-tools', {
      capturedAt: new Date().toISOString(),
      ...researched,
    });
    assert.equal(researched.ai.state, 'generated', researched.ai.reason);
    validateAiReport(researched.ai.report, researched);
    const tools = researched.ai.execution.filter((s: { step: string }) =>
      s.step.startsWith('Read-only tool executed:'),
    );
    assert.ok(tools.length <= 4);
    if (!tools.length)
      assert.ok(
        researched.ai.execution.some(
          (step: { step: string }) =>
            step.step ===
            'Optional investigation unavailable; continued with deterministic evidence',
        ),
      );

    record(
      'Optional DeepSeek investigation stays bounded; an unavailable planner preserves a validated real report',
      { tools, plannerFallback: tools.length === 0 },
    );
  }
  await context.close();
  async function startFailure(missing: 'cmc' | 'deepseek') {
    child = spawn(
      process.execPath,
      ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3002'],
      {
        env: {
          ...process.env,
          ...(missing === 'cmc'
            ? { CMC_API_KEY: '', COINMARKETCAP_API_KEY: '' }
            : { DEEPSEEK_API_KEY: '' }),
        },
        stdio: 'ignore',
        windowsHide: true,
      },
    );
    for (let i = 0; i < 60; i++) {
      try {
        if (
          (await fetch('http://127.0.0.1:3002/api/health', { signal: AbortSignal.timeout(500) })).ok
        )
          return;
      } catch {}
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error('Failure server did not start');
  }
  async function stopFailure() {
    if (child && child.exitCode === null) {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    }
    child = undefined;
  }
  await startFailure('cmc');
  const missing = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const missingPage = await missing.newPage();
  await missingPage.goto('http://127.0.0.1:3002');
  await expect(missingPage.getByRole('button', { name: 'Retry market data' })).toBeVisible();
  await expect(missingPage.getByTestId('compare-trade')).toBeDisabled();
  assert.equal(await missingPage.evaluate((k) => localStorage.getItem(k), key), null);
  const blocked = await missing.request.post('http://127.0.0.1:3002/api/analyst', {
    data: {
      positions: starter.positions,
      trade: { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
      consent: true,
    },
  });
  assert.equal(blocked.status(), 503);
  await missingPage.screenshot({ path: 'docs/screenshots/bright-cmc-unavailable.png' });
  await axe(missingPage);
  await missing.close();
  await stopFailure();
  record(
    'Genuinely missing CMC key: real production server blocks analysis with 503 and never writes a fake starter or empty portfolio',
  );
  if (!noAi) {
    await startFailure('deepseek');
    const fail = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const failPage = await fail.newPage();
    await failPage.goto('http://127.0.0.1:3002');
    await ready(failPage);
    await failPage.getByTestId('include-ai').check();
    await failPage.getByTestId('compare-trade').click();
    await expect(failPage.getByRole('button', { name: 'Retry insights' })).toBeVisible();
    await expect(failPage.getByTestId('asset-impact-value')).toContainText('41.7%');
    await expect(failPage.getByTestId('ai-summary')).toHaveCount(0);
    assert.doesNotMatch(await failPage.locator('body').innerText(), /AI_KEY_NOT_CONFIGURED/);
    await failPage
      .locator('#impact')
      .screenshot({ path: 'docs/screenshots/bright-ai-unavailable.png' });
    await axe(failPage);
    await failPage.getByTestId('insight-sources').click();
    await failPage
      .locator('details')
      .filter({ has: failPage.getByText('Sources and processing details', { exact: true }) })
      .locator('summary')
      .first()
      .click();
    await expect(failPage.locator('#ai-evidence-detail')).toContainText('AI_KEY_NOT_CONFIGURED');
    await fail.close();
    await stopFailure();
    record(
      'Genuinely missing DeepSeek key: unobtrusive retry, valid deterministic output and technical failure reason only in details',
    );
  }
  assert.deepEqual(errors, []);
  record('No uncaught runtime errors');
  await save(noAi ? 'bright-frontend-ux-verification' : 'bright-frontend-verification', {
    verifiedAt: new Date().toISOString(),
    base,
    mode: 'Actual production browser and real CMC/DeepSeek. No route fulfillment, provider mocks, response replay or invented quotes.',
    noAi,
    checks,
    errors,
  });
  console.log(`ALL ${checks.length} BRIGHT FRONTEND CHECKS PASSED`);
} finally {
  if (child && child.exitCode === null) child.kill();
  await browser.close();
}
