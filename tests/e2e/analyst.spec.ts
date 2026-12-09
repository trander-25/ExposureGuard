import { expect, test } from '@playwright/test';
import { validateAiReport } from '../../src/lib/ai/validate';
test('preview edits never make unsolicited AI requests', async ({ page }) => {
  let count = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/analyst')) count++;
  });
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await page.getByTestId('compare-trade').click();
  await page.getByLabel('Investment amount (USD)').fill('1000');
  await expect(page.getByTestId('asset-impact-value')).toContainText('36.4%');
  await expect(page.locator('.result-state')).toHaveText('Live preview');
  expect(count).toBe(0);
});
test('@live explicitly consented actual DeepSeek report validates', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await page.getByTestId('include-ai').check();
  const completed = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), {
    timeout: 65000,
  });
  await page.getByTestId('compare-trade').click();
  const result = await (await completed).json();
  expect(result.ai.state).toBe('generated');
  validateAiReport(result.ai.report, result);
  await expect(page.getByTestId('ai-summary')).toBeVisible();
});
