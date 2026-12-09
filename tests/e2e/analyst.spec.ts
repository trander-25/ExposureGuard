import { expect, test } from '@playwright/test';
import { validateAiReport } from '../../src/lib/ai/validate';
test('analysis automatically requests insights; preview edits do not repeat the request', async ({
  page,
}) => {
  let count = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/analyst')) count++;
  });
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await page.getByTestId('compare-trade').click();
  await expect.poll(() => count).toBe(1);
  await page.getByLabel('Investment amount (USD)').fill('1000');
  await expect(page.getByTestId('asset-impact-value')).toContainText('36.4%');
  await expect(page.locator('.result-state')).toHaveText('Live preview');
  expect(count).toBe(1);
});
test('@live automatic actual DeepSeek report validates', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  const completed = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), {
    timeout: 65000,
  });
  await page.getByTestId('compare-trade').click();
  const result = await (await completed).json();
  expect(result.ai.state).toBe('generated');
  validateAiReport(result.ai.report, result);
  await expect(page.getByTestId('ai-summary')).toBeVisible();
});
