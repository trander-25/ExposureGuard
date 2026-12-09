import { expect, test } from '@playwright/test';
import { validateAiReport } from '../../src/lib/ai/validate';
test('one simulation automatically requests insights and editing invalidates them', async ({
  page,
}) => {
  let count = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/api/analyst')) count++;
  });
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  expect(count).toBe(0);
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await page.getByTestId('compare-trade').click();
  await expect.poll(() => count).toBe(1);
  await page.getByLabel('Investment amount (USD)').fill('1000');
  await expect(page.getByTestId('impact-underlying')).toContainText('27.3%');
  expect(count).toBe(1);
  await expect(page.getByTestId('ai-summary')).toHaveCount(0);
});
test('@live actual DeepSeek report uses the same canonical reference calculations', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  const done = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), { timeout: 65000 });
  await page.getByTestId('compare-trade').click();
  const response = await done;
  const result = await response.json();
  expect(response.status()).toBe(200);
  expect(result.ai.state).toBe('generated');
  validateAiReport(result.ai.report, result);
  expect(result.result.after.totalValueUsd).toBeCloseTo(15000);
  expect(result.result.after.concentration.knownUnderlyingHhi).toBeCloseTo(0.44);
  await expect(page.getByTestId('ai-summary')).toBeVisible();
});
