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
try {
  await mkdir('docs/screenshots', { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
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
  await expect(page.getByTestId('try-example').first()).toBeEnabled();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('before your next trade');
  await expect(page.getByTestId('compare-trade')).toBeDisabled();
  check('English first-use explanation and clear empty state with actual CMC data');
  await page.getByRole('link', { name: 'Help', exact: true }).click();
  await page.locator('.plain-glossary > summary').click();
  await expect(page.locator('.plain-glossary')).toContainText(
    'Two tokens can track the same asset',
  );
  await page.locator('.plain-glossary > summary').click();
  await page.locator('.plain-glossary > summary').click();
  const guideOpened = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Read the step-by-step guide' }).click();
  const guide = await guideOpened;
  await expect(guide.getByRole('heading', { level: 1 })).toContainText(
    'Understand what your next trade would change',
  );
  await expect(guide.locator('.help-page details')).toHaveCount(6);
  await guide.locator('.help-page details > summary').first().click();
  await expect(guide.locator('.help-page details').first()).toContainText('Retry market data');
  assert.deepEqual(
    (await new AxeBuilder({ page: guide }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze())
      .violations,
    [],
  );
  await guide.close();
  await page.locator('.plain-glossary > summary').click();
  check('Replayable three-step help, plain-language glossary and accessible guide page');
  await page.getByTestId('try-example').first().click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  // Focusing a field without changing it must not consume the previous Undo action.
  await page.getByLabel('USD value for NVDAX').focus();
  await page.getByLabel('USD value for NVDAX').press('Tab');
  await expect(page.locator('.workflow-steps [aria-current="step"]')).toContainText('Try a trade');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.locator('.empty-portfolio')).toBeVisible();
  check('Sample portfolio can be undone without trapping the first-time user');
  await page.getByTestId('try-example').first().click();
  await page.getByRole('button', { name: 'Remove NVDAX' }).click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await page.getByLabel('USD value for NVDAX').fill('3100');
  await page.getByLabel('USD value for NVDAX').press('Tab');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await page.getByRole('button', { name: 'Clear portfolio' }).click();
  await expect(page.locator('.empty-portfolio')).toBeVisible();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await page.getByTestId('load-etf-example').click();
  await expect(page.getByLabel('USD value for SPYon')).toHaveValue('4000');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(page.getByLabel('USD value for TSLAX')).toHaveValue('2000');
  check('Delete, edit, clear and example replacement all support Undo');
  await expect(page.locator('.trade-preview')).toContainText('$12,000.00');
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('.result-takeaways')).toContainText('Adds a new issuer');
  await expect(page.locator('.workflow-steps [aria-current="step"]')).toContainText(
    'Compare the result',
  );
  await expect(page.locator('#impact')).toContainText('+11.67 pp');
  await expect(page.locator('.advanced-measures .dimension-comparison')).toBeHidden();
  await page.locator('.advanced-measures > summary').click();
  await expect(page.locator('.advanced-measures .dimension-comparison')).toBeVisible();
  await page.locator('.advanced-measures > summary').click();
  check('Trade preview, plain-language outcome and optional advanced figures');
  await page.getByLabel('New capital (USD)').fill('1000');
  await expect(page.getByTestId('compare-trade')).toHaveText('Update comparison');
  await expect(page.locator('#ai-analyst')).toHaveCount(0);
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('$11,000');
  check('Changed inputs clearly require refreshed results and hide the outdated AI panel');
  const layout = [];
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const row = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    assert.ok(row.scrollWidth <= width, `Page overflows at ${width}`);
    layout.push(row);
    await page.screenshot({ path: `docs/screenshots/product-home-${width}.png` });
    if ([1440, 390].includes(width)) {
      await page.locator('#how-it-works').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `docs/screenshots/product-workflow-${width}.png` });
      await page.locator('#impact').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `docs/screenshots/product-results-${width}.png` });
      assert.deepEqual(
        (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze())
          .violations,
        [],
      );
    }
  }
  check('Five responsive widths and real-page desktop/mobile accessibility');
  assert.deepEqual(errors, []);
  assert.equal(aiRequests, 0);
  check('No runtime errors; onboarding and edits never trigger an AI request');
  await writeFile(
    'evidence/product-usability-verification.json',
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        base,
        mode: 'Actual browser with real CMC data; no request interception or mocked responses',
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
