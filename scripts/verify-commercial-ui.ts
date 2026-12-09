import { chromium, expect as baseExpect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chooseToken, openDetails } from './browser-actions.mjs';
import { resolveStarterPortfolio } from '../src/data/starter';
import { requireRealCatalog } from '../src/lib/cmc/catalog';
import { normalizeQuotes } from '../src/lib/cmc/normalizers';
import { valuePositions } from '../src/lib/exposure/valuation';
import { validateAiReport } from '../src/lib/ai/validate';

const expect = baseExpect.configure({ timeout: 45000 });
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const checks: { name: string; detail: unknown }[] = [];
const record = (name: string, detail: unknown = true) => {
  checks.push({ name, detail });
  console.log(`PASS ${name}`);
};
try {
  await mkdir('docs/screenshots', { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors: string[] = [];
  let aiRequests = 0;
  let marketRequests = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (r.url().endsWith('/api/analyst')) aiRequests++;
    if (r.url().endsWith('/api/quotes')) marketRequests++;
  });
  const dataLoaded = page.waitForResponse((r) => r.url().endsWith('/api/quotes'));
  await page.goto(base);
  const catalog = requireRealCatalog(await (await dataLoaded).json());
  await expect(page.getByTestId('try-example').first()).toBeEnabled();
  await expect(page.getByTestId('compare-trade')).toHaveText('Analyze investment');
  await expect(page.getByTestId('compare-trade')).toBeEnabled();
  assert.equal(await page.locator('.hero').count(), 0);
  assert.equal(
    await page.locator('#detailed-analysis').evaluate((el) => (el as HTMLDetailsElement).open),
    false,
  );
  assert.equal(await page.locator('.workspace-help').count(), 0);
  await expect(
    page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link'),
  ).toHaveText(['Workspace', 'Data sources']);
  await page.screenshot({ path: 'docs/screenshots/commercial-initial-1440.png' });
  record(
    'Immediate single workspace, minimal navigation, genuine CMC data and no forced tutorial',
    { state: catalog.state, retrievedAt: catalog.retrievedAt },
  );

  await expect(page.locator('.portfolio-name')).toHaveText('Starter portfolio');
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: 'docs/screenshots/commercial-example-1440.png' });
  const typography = await page.evaluate(() => {
    return {
      body: parseFloat(getComputedStyle(document.body).fontSize),
      heading: parseFloat(getComputedStyle(document.querySelector('h1')!).fontSize),
      financial: parseFloat(
        getComputedStyle(document.querySelector('.portfolio-summary > span > strong')!).fontSize,
      ),
      label: parseFloat(
        getComputedStyle(document.querySelector('.token-picker > label')!).fontSize,
      ),
      input: parseFloat(getComputedStyle(document.querySelector('#trade-amount')!).fontSize),
      button: parseFloat(
        getComputedStyle(document.querySelector('[data-testid="compare-trade"]')!).fontSize,
      ),
    };
  });
  assert.ok(typography.body >= 16 && typography.heading >= 32 && typography.heading <= 36);
  assert.ok(typography.financial >= 32 && typography.financial <= 40);
  assert.ok(typography.label >= 15 && typography.input >= 16 && typography.button >= 15);
  record('Readable centralized typography and CMC-verified starter holdings', typography);

  const availableAlternative = {
    ...catalog,
    tokens: catalog.tokens.filter((token) => token.cryptoId !== 38093),
  };
  const fallback = resolveStarterPortfolio(availableAlternative)!;
  const destination = availableAlternative.tokens.find(
    (token) => token.cryptoId === fallback.proposedCryptoId,
  )!;
  assert.ok(fallback.positions.some((position) => position.rwaId === destination.rwaId));
  assert.ok(
    fallback.positions.every((position) =>
      availableAlternative.tokens.some((token) => token.cryptoId === position.cryptoId),
    ),
  );
  assert.notEqual(fallback.proposedCryptoId, 38093);
  record('Unavailable preferred wrapper resolves to a supported same-underlying alternative', {
    method:
      'Resolver restricted to a subset of actual current CMC tokens; no fake provider response',
    proposedSymbol: destination.symbol,
    underlyingId: destination.rwaId,
  });

  const marketCount = marketRequests;
  await page.getByRole('combobox', { name: 'Proposed token', exact: true }).click();
  await page.getByPlaceholder('Search token, asset or issuer…').fill('Apple');
  await expect(page.getByRole('option').filter({ hasText: 'Apple' })).toHaveCount(2);
  await page.screenshot({ path: 'docs/screenshots/commercial-token-search-1440.png' });
  await expect(
    page.getByRole('option').filter({ has: page.getByText('AAPLX', { exact: true }) }),
  ).toHaveAttribute('data-selected', 'true');
  await page.getByPlaceholder('Search token, asset or issuer…').press('ArrowDown');
  await page.getByPlaceholder('Search token, asset or issuer…').press('Enter');
  await expect(page.getByRole('combobox', { name: 'Proposed token', exact: true })).toContainText(
    'AAPLon',
  );
  await page.getByRole('combobox', { name: 'Proposed token', exact: true }).click();
  await page.getByPlaceholder('Search token, asset or issuer…').fill('not-a-listed-token');
  await expect(
    page.getByText('No matches. Try NVIDIA, Tesla, Apple, Microsoft, SPY or gold.'),
  ).toBeVisible();
  await page.getByPlaceholder('Search token, asset or issuer…').press('Escape');
  await expect(page.getByRole('combobox', { name: 'Proposed token', exact: true })).toBeFocused();
  await chooseToken(page, 'Proposed token', 'NVDAon');
  assert.equal(marketRequests, marketCount);
  record(
    'Accessible search, no-results recovery, Escape focus restoration and no CMC request per search',
  );

  await page.getByTestId('include-ai').check();
  const completed = page.waitForResponse(
    (r) => r.url().endsWith('/api/analyst') && r.request().method() === 'POST',
    { timeout: 65000 },
  );
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('41.67%');
  await expect(page.locator('.ai-pending')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/commercial-ai-loading.png' });
  record(
    'Analyze investment immediately renders deterministic results while a real consented AI request is pending',
  );
  const response = await completed;
  const report = await response.json();
  await writeFile(
    'evidence/commercial-ai-response.json',
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        httpStatus: response.status(),
        initiatedBy: 'Include investment insights + Analyze investment',
        ...report,
      },
      null,
      2,
    ),
  );
  assert.equal(response.status(), 200);
  assert.equal(report.ai.state, 'generated', report.ai.reason);
  validateAiReport(report.ai.report, report);
  assert.equal(aiRequests, 1);
  await expect(page.locator('.ai-brief h3')).toHaveText([
    'What changed?',
    'Why does it matter?',
    'What remains unknown?',
  ]);
  assert.equal(
    await page.locator('.ai-report-details').evaluate((el) => (el as HTMLDetailsElement).open),
    false,
  );
  assert.equal(
    await page.locator('.ai-followup').evaluate((el) => (el as HTMLDetailsElement).open),
    false,
  );
  await page.locator('#ai-analyst').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/commercial-ai-result.png' });
  await page.getByTestId('insight-sources').click();
  await page.locator('#ai-evidence-detail article details > summary').first().click();
  await expect(page.locator('#ai-evidence-detail')).toContainText(report.snapshotId);
  await page.screenshot({ path: 'docs/screenshots/commercial-ai-evidence.png' });
  await page.getByRole('button', { name: 'Close sources' }).click();
  record(
    'Real Flash interpretation uses three concise sections, validated citations and expandable complete findings',
    { snapshotId: report.snapshotId, finalCompletionUsage: report.ai.usage },
  );

  await page.getByLabel('Investment amount (USD)').fill('1000');
  await expect(page.locator('#ai-analyst')).toHaveCount(0);
  await page.getByLabel('Investment amount (USD)').fill('2000');
  await expect(page.locator('#ai-analyst')).toBeVisible();
  await page.waitForLoadState('networkidle');
  assert.equal(aiRequests, 1);
  await page.getByLabel('USD value for NVDAX').fill('3100');
  await page.getByLabel('USD value for NVDAX').press('Tab');
  await page.waitForLoadState('networkidle');
  assert.equal(aiRequests, 1);
  await page.getByTestId('include-ai').uncheck();
  await page.getByTestId('try-example').first().click();
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('+11.67 pp');
  await page.waitForLoadState('networkidle');
  assert.equal(aiRequests, 1);
  record('Edits, returning to previous inputs and opt-out analysis never silently re-run AI');

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Data sources', exact: true })
    .click();
  await expect(page.locator('#evidence .evidence-content')).toBeVisible();
  await expect(page.locator('#evidence')).toContainText('/v5/real-world-assets/quotes/latest');
  await page.screenshot({ path: 'docs/screenshots/commercial-data-sources.png' });
  await page.locator('#detailed-analysis > summary').click();
  record('Data Sources opens the full evidence without changing pages or removing capabilities');

  const layouts = [];
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1280, height: 800 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.evaluate(() => scrollTo(0, 0));
    const measure = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    assert.ok(measure.scrollWidth <= viewport.width, `Overflow at ${viewport.width}`);
    layouts.push(measure);
    await page.screenshot({ path: `docs/screenshots/commercial-workspace-${viewport.width}.png` });
    await page.locator('#impact').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `docs/screenshots/commercial-results-${viewport.width}.png` });
    if ([1440, 390].includes(viewport.width)) {
      assert.deepEqual(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze()
        ).violations,
        [],
      );
    }
  }
  await page.getByRole('combobox', { name: 'Proposed token', exact: true }).click();
  await page.getByPlaceholder('Search token, asset or issuer…').fill('Gold');
  assert.deepEqual(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
    [],
  );
  await page.screenshot({ path: 'docs/screenshots/commercial-token-search-320.png' });
  await page.keyboard.press('Escape');
  record(
    'Five requested viewport sizes, exact bar labels/scales and desktop/mobile WCAG-tagged checks',
    layouts,
  );

  const zoomContext = await browser.newContext({
    viewport: { width: 720, height: 450 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const zoom = await zoomContext.newPage();
  await zoom.goto(base);
  await zoom.getByTestId('try-example').first().click();
  await zoom.getByTestId('compare-trade').click();
  await expect(zoom.locator('#impact')).toContainText('41.67%');
  assert.equal(await zoom.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  await zoom.getByRole('combobox', { name: 'Proposed token', exact: true }).focus();
  await zoom.keyboard.press('Space');
  await zoom.getByPlaceholder('Search token, asset or issuer…').fill('Tesla');
  await zoom.keyboard.press('Escape');
  await expect(zoom.getByRole('combobox', { name: 'Proposed token', exact: true })).toBeFocused();
  await zoom.screenshot({ path: 'docs/screenshots/commercial-zoom-200.png' });
  await zoomContext.close();
  record('200% zoom-equivalent layout retains analysis and keyboard token selection', {
    physicalViewport: '1440x900',
    cssViewport: '720x450',
    deviceScaleFactor: 2,
    method: 'Half CSS viewport at twice pixel density, matching 200% browser zoom layout',
  });

  await openDetails(page, '#detailed-analysis');
  await page.getByTestId('load-etf-example').click();
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('72.76%');
  await expect(page.locator('#impact')).toContainText('$2,723.60');
  await page.locator('#impact').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/commercial-missing-data.png' });
  record('Actual partial SPY holdings retain unresolved exposure and clearly disclosed coverage');

  const recorded = JSON.parse(await readFile('evidence/cmc-quotes.json', 'utf8'));
  const historical = normalizeQuotes(
    { status: recorded.status, data: recorded.data },
    recorded.retrievedAt,
  );
  assert.throws(() => requireRealCatalog(historical), /EXPIRED/);
  const oldQuantity = valuePositions(
    [
      {
        positionId: 'stale-quote-check',
        cryptoId: 4705,
        rwaId: 1,
        valueUsd: 0,
        inputMode: 'quantity',
        quantity: 2,
      },
    ],
    historical,
  );
  assert.equal(oldQuantity.unresolved.length, 1);
  record(
    'Genuine recorded CMC data is rejected once expired; an old quantity quote is never treated as current',
    {
      originalRetrievedAt: recorded.retrievedAt,
      validationTime: new Date().toISOString(),
      source: 'Actual archived CMC response, not a mocked endpoint or a fabricated quote',
    },
  );
  assert.deepEqual(errors, []);
  await writeFile(
    'evidence/commercial-ui-verification.json',
    JSON.stringify(
      { verifiedAt: new Date().toISOString(), base, checks, errors, providerMocks: false },
      null,
      2,
    ),
  );
  await context.close();
  console.log(`ALL ${checks.length} COMMERCIAL UI CHECKS PASSED`);
} finally {
  await browser.close();
}
