import { chooseToken, openDetails } from './browser-actions.mjs';
import { chromium, expect as baseExpect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const expect = baseExpect.configure({ timeout: 35000 });
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const checks = [];
const check = (name) => {
  checks.push(name);
  console.log(`PASS ${name}`);
};
const key = 'exposure-guard:portfolio:v1';
const nameKey = 'exposure-guard:portfolio-name:v1';
try {
  await mkdir('docs/screenshots', { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors = [];
  let aiRequests = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (request.url().endsWith('/api/analyst')) aiRequests++;
  });
  const response = page.waitForResponse((r) => r.url().endsWith('/api/quotes'));
  await page.goto(base);
  const catalog = await (await response).json();
  assert.ok(['live', 'cached'].includes(catalog.state));
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await expect(page.getByLabel('USD value for TSLAX')).toHaveValue('2000');
  await expect(page.getByLabel('USD value for PAXG')).toHaveValue('5000');
  await expect(page.locator('.portfolio-name')).toHaveText('Starter portfolio');
  await expect(page.getByRole('combobox', { name: 'Proposed token', exact: true })).toContainText(
    'NVDAon',
  );
  await expect(page.getByLabel('Investment amount (USD)')).toHaveValue('2000');
  await expect(page.getByTestId('compare-trade')).toBeEnabled();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('.hero, .workflow-guide, .workspace-help').count(), 0);
  await page.screenshot({ path: 'docs/screenshots/final-starter-1440.png' });
  check('First visit initializes three editable CMC-verified holdings and a meaningful investment');
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('41.67%');
  await expect(page.locator('#impact')).toContainText('+11.67 pp');
  await expect(page.locator('.result-takeaways')).toContainText('Adds a new issuer');
  await expect(
    page.getByRole('heading', { name: 'Investment insights', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.advanced-measures .dimension-comparison')).toBeHidden();
  check('One-click analysis runs actual exposure calculations with secondary technical details');
  await page.getByLabel('USD value for NVDAX').fill('3100');
  await page.getByLabel('USD value for NVDAX').press('Tab');
  await page.reload();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3100');
  await expect(page.getByTestId('compare-trade')).toBeEnabled();
  check('Edited portfolio survives reload and is not replaced by starter initialization');
  await page.getByRole('button', { name: 'Clear portfolio', exact: true }).click();
  await expect(page.locator('.empty-portfolio')).toBeVisible();
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).toBe('[]');
  await page.reload();
  await expect(page.getByTestId('try-example')).toBeEnabled();
  await expect(page.locator('.position-row')).toHaveCount(0);
  await expect(page.locator('.portfolio-name')).toHaveText('Portfolio');
  await expect(page.getByTestId('compare-trade')).toBeDisabled();
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), '[]');
  check('Deliberately cleared empty portfolio stays empty across reload');
  await page.getByTestId('build-portfolio').click();
  await chooseToken(page, 'Token you own', 'PAXG');
  await page.getByLabel('Value or quantity').selectOption('quantity');
  await page.getByLabel('Number of tokens', { exact: true }).fill('2');
  await page.getByTestId('save-holding').click();
  await expect(page.getByLabel('Quantity for PAXG')).toHaveValue('2');
  const quote = catalog.tokens.find((token) => token.cryptoId === 4705);
  assert.ok(quote.marketPriceUsd > 0 && quote.sourceTimestamp);
  await expect(page.locator('.portfolio-summary')).toContainText(
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(quote.marketPriceUsd * 2),
  );
  await page.reload();
  await expect(page.getByLabel('Quantity for PAXG')).toHaveValue('2');
  await expect(page.getByTestId('compare-trade')).toBeEnabled();
  check('Manual holding entry uses the real individual token price and preserves quantity');
  await page.getByTestId('try-example').click();
  await expect(page.locator('.portfolio-name')).toHaveText('Starter portfolio');
  await page.getByLabel('USD value for NVDAX').focus();
  await page.getByLabel('USD value for NVDAX').press('Tab');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByLabel('Quantity for PAXG')).toHaveValue('2');
  await expect(page.locator('.portfolio-name')).toHaveText('Portfolio');
  await page.getByTestId('try-example').click();
  await page.getByRole('button', { name: 'Remove NVDAX', exact: true }).click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await openDetails(page, '#detailed-analysis');
  await page.getByTestId('load-etf-example').click();
  await expect(page.getByLabel('USD value for SPYon')).toHaveValue('4000');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByLabel('USD value for TSLAX')).toHaveValue('2000');
  await expect(page.locator('.portfolio-name')).toHaveText('Starter portfolio');
  check('Reset, remove and ETF replacement support Undo, including portfolio name');
  // Existing user input, not substituted market data. All identities and prices still come from CMC.
  await page.evaluate(
    ({ key, nameKey }) => {
      const saved = JSON.parse(localStorage.getItem(key));
      saved[0].valueUsd = 4321;
      localStorage.setItem(key, JSON.stringify([saved[0]]));
      localStorage.removeItem(nameKey);
    },
    { key, nameKey },
  );
  await page.reload();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('4321');
  await expect(page.locator('.position-row')).toHaveCount(1);
  await expect(page.locator('.portfolio-name')).toHaveText('Saved portfolio');
  await expect(page.getByTestId('compare-trade')).toBeEnabled();
  check('Existing older saved portfolio is preserved without optional name metadata');
  await page.evaluate((key) => localStorage.setItem(key, '{invalid'), key);
  await page.reload();
  await expect(page.getByTestId('try-example')).toBeEnabled();
  await expect(page.locator('.position-row')).toHaveCount(0);
  await expect(page.locator('body')).toContainText('Saved holdings could not be restored');
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), key), '{invalid');
  await page.getByTestId('try-example').click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  check('Unreadable saved content is preserved until the user explicitly resets');

  await expect(page.locator('body')).not.toContainText('Saved holdings could not be restored');
  await page.getByTestId('compare-trade').click();
  await page.getByLabel('Investment amount (USD)').fill('1000');
  await expect(page.locator('#ai-analyst')).toHaveCount(0);
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('$11,000');
  check('Changed investment requires new analysis and hides outdated insights');
  const guideOpened = page.waitForEvent('popup');
  await page.getByRole('link', { name: /Help/ }).click();
  const guide = await guideOpened;
  await expect(guide.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(guide.locator('body')).toContainText('preconfigured hypothetical holdings');
  await guide.locator('.help-page details > summary').first().click();
  await expect(guide.locator('.help-page details').first()).toContainText('Retry market data');
  assert.deepEqual(
    (
      await new AxeBuilder({ page: guide })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
    [],
  );
  const internalCopy =
    /\b(hackathon|MVP|prototype|demo mode|development mode|test scenarios|developer notes|placeholder|P0|P1|P2)\b/i;
  assert.doesNotMatch(await guide.locator('body').innerText(), internalCopy);
  await guide.goto(`${base}/methodology`);
  assert.doesNotMatch(await guide.locator('body').innerText(), internalCopy);
  await guide.close();
  assert.doesNotMatch(await page.locator('body').innerText(), internalCopy);
  check('Public workspace, working Help and methodology use investor-facing language');
  const layout = [];
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1280, height: 800 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.evaluate(() => scrollTo(0, 0));
    const row = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    assert.ok(row.scrollWidth <= viewport.width, `Page overflows at ${viewport.width}`);
    const inputWidths = await page.locator('.position-value input').evaluateAll((inputs) =>
      inputs.map((input) => {
        const style = getComputedStyle(input);
        const canvas = document.createElement('canvas');
        const painter = canvas.getContext('2d');
        painter.font = style.font;
        return {
          available:
            input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
          needed: painter.measureText(input.value).width,
        };
      }),
    );
    assert.ok(
      inputWidths.every((input) => input.available >= input.needed),
      `Holding value is clipped at ${viewport.width}`,
    );
    layout.push(row);
    await page.screenshot({ path: `docs/screenshots/final-workspace-${viewport.width}.png` });
    await page.locator('#impact').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `docs/screenshots/final-results-${viewport.width}.png` });
    if ([1440, 390].includes(viewport.width))
      assert.deepEqual(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze()
        ).violations,
        [],
      );
  }
  check('Desktop, laptop, tablet and two mobile widths: no overflow; desktop/mobile axe checks');
  assert.deepEqual(errors, []);
  assert.equal(aiRequests, 0);
  check('No runtime errors or unsolicited AI requests during first use, edits, reloads or reset');
  await writeFile(
    'evidence/product-usability-verification.json',
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        base,
        mode: 'Actual production browser with real CMC data; no request interception or mocked provider responses',
        checks,
        layout,
        errors,
        automaticAiRequests: aiRequests,
      },
      null,
      2,
    ),
  );
  await context.close();
  console.log(`ALL ${checks.length} PRODUCT UX CHECKS PASSED`);
} finally {
  await browser.close();
}
