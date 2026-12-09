import { openDetails } from '../../scripts/browser-actions.mjs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { catalogFixture } from '../fixtures/catalog';
import { buildEvidenceBundle } from '../../src/lib/ai/bundle';
import { validReport } from '../fixtures/ai-report';
test.beforeEach(async ({ page }) => {
  await page.route('**/api/quotes', (route) => route.fulfill({ json: catalogFixture() }));
});
test('golden example, grounded AI report and scoped evidence work end to end', async ({ page }) => {
  await page.route('**/api/analyst', async (route) => {
    const request = route.request().postDataJSON();
    const { context: _context, ...bundle } = buildEvidenceBundle(
      request.positions,
      request.trade,
      catalogFixture(),
    );
    void _context;
    await route.fulfill({
      json: {
        ...bundle,
        generatedAt: new Date().toISOString(),
        cached: false,
        ai: {
          state: 'generated',
          report: validReport(),
          reason: null,
          usage: { totalTokens: 150 },
          execution: [
            { step: 'Fixture-backed test execution', completedAt: new Date().toISOString() },
          ],
        },
      },
    });
  });
  await page.goto('/');
  await page.getByTestId('try-example').first().click();
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('41.67%');
  await expect(page.locator('#impact')).toContainText('+11.67 pp');
  await page.getByTestId('ai-consent').check();
  await page.getByTestId('ai-explain').click();
  await expect(page.getByRole('heading', { name: 'What changed?', exact: true })).toBeVisible();
  await expect(page.locator('#ai-analyst')).toContainText('Insights ready');
  await page.getByTestId('insight-sources').click();
  await expect(page.locator('#ai-evidence-detail')).toContainText('calc-new-issuer');
  await expect(page.locator('#ai-evidence-detail')).toContainText('snapshot');
  const a11y = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(a11y.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('AI failures preserve the deterministic scenario and do not claim generated content', async ({
  page,
}) => {
  await page.route('**/api/analyst', async (route) => {
    const request = route.request().postDataJSON();
    const { context: _context, ...bundle } = buildEvidenceBundle(
      request.positions,
      request.trade,
      catalogFixture(),
    );
    void _context;
    await route.fulfill({
      json: {
        ...bundle,
        generatedAt: new Date().toISOString(),
        cached: false,
        ai: {
          state: 'unavailable',
          report: null,
          reason: 'AI_HTTP_503',
          usage: null,
          execution: [],
        },
      },
    });
  });
  await page.goto('/');
  await page.getByTestId('try-example').first().click();
  await page.getByTestId('compare-trade').click();
  await page.getByTestId('ai-consent').check();
  await page.getByTestId('ai-explain').click();
  await expect(page.locator('#ai-analyst')).toContainText('Insights unavailable');
  await expect(page.locator('#ai-analyst')).toContainText(
    'Your exposure analysis is still available.',
  );
  await expect(page.locator('#impact')).toContainText('+11.67 pp');
});
test('identity map and reference category view are interactive', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('try-example').first().click();
  await openDetails(page, '#detailed-analysis');
  await page.locator('.identity-row').first().getByRole('button').last().click();
  await expect(page.locator('.identity-detail')).toContainText('NVDAX');
  await expect(page.locator('.identity-detail')).toContainText('TSLAX');
  await page.getByRole('tab', { name: 'By asset class' }).click();
  await expect(page.locator('#allocation-view')).toContainText('stock');
  await expect(page.locator('#allocation-view')).toContainText('50.00%');
});
test('quantity mode rejects missing quotes while a manual notional remains usable', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('try-example')).toBeEnabled();
  await page.getByRole('button', { name: 'Clear portfolio', exact: true }).click();
  await page.getByTestId('build-portfolio').click();
  await page.getByLabel('Value or quantity').selectOption('quantity');
  await page.getByLabel('Number of tokens', { exact: true }).fill('5');
  await page.getByRole('button', { name: 'Save holding' }).click();
  await expect(page.locator('.portfolio-panel').getByRole('alert')).toContainText(
    'token-specific quote',
  );
  await page.getByLabel('Value or quantity').selectOption('usd');
  await page.getByLabel('Holding value (USD)').fill('500');
  await page.getByRole('button', { name: 'Save holding' }).click();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('500');
});
