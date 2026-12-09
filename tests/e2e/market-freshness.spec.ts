import { test, expect } from '@playwright/test';
import { chooseToken } from '../../scripts/browser-actions.mjs';

test('startup explains the wait and recovers automatically from connection failures', async ({
  page,
}, testInfo) => {
  test.setTimeout(150000);
  if (testInfo.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 568 });
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  let attempts = 0;
  await page.route('**/api/quotes', async (route) => {
    attempts++;
    if (attempts === 1) await gate;
    // Deliberate browser connection failures; no provider data or HTTP response is fabricated.
    if (attempts <= 2) await route.abort('connectionfailed');
    else await route.continue();
  });
  try {
    await page.goto('/');
    await expect(page.getByText('Preparing your workspace', { exact: true })).toBeVisible();
    await expect(page.getByText(/Your portfolio will appear automatically/)).toBeVisible();
    await expect(page.getByTestId('compare-trade')).toBeDisabled();
    await expect(page.getByRole('heading', { name: 'Loading your holdings…' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'No holdings yet' })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: `docs/screenshots/freshness/startup-${testInfo.project.name}.png`,
    });
  } finally {
    resume();
  }
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 130000 });
  expect(attempts).toBe(3);
  await expect(page.getByTestId('holding-row')).toHaveCount(4);
  await expect(page.getByText('Preparing your workspace', { exact: true })).toHaveCount(0);
});
test('source age is readable without a cache badge and the NVIDIA example names the tie', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 90000 });
  await expect(page.locator('.cmc-status')).not.toContainText('Cached');
  await expect(page.locator('.cmc-status')).toContainText(/Just updated|\d+m ago/);
  await chooseToken(page, 'RWA token', 'NVDAB');
  await expect(page.locator('.rule-insight')).toContainText('Gold and NVIDIA tie at 46.7%');
  await page.goto('/data');
  await expect(page.getByTestId('actual-cmc-evidence')).toBeVisible({ timeout: 90000 });
  await expect(page.locator('.data-metrics').first()).toContainText('Available');
  await expect(page.locator('.data-metrics').first()).not.toContainText('cached');
});
test('@live actual minute refresh receives a newer CMC snapshot without replacing saved quantities', async ({
  page,
}) => {
  test.setTimeout(150000);
  const first = page.waitForResponse((r) => r.url().endsWith('/api/quotes'));
  await page.goto('/');
  const initial = await (await first).json();
  await expect(page.getByTestId('holding-row')).toHaveCount(4, { timeout: 90000 });
  const saved = await page.evaluate(() => localStorage.getItem('exposure-guard:portfolio:v1'));
  const next = await page.waitForResponse(
    async (r) =>
      r.url().endsWith('/api/quotes') &&
      r.ok() &&
      (await r.json()).responseTimestamp !== initial.responseTimestamp,
    { timeout: 130000 },
  );
  const refreshed = await next.json();
  expect(Date.parse(refreshed.responseTimestamp)).toBeGreaterThan(
    Date.parse(initial.responseTimestamp),
  );
  expect(await page.evaluate(() => localStorage.getItem('exposure-guard:portfolio:v1'))).toBe(
    saved,
  );
  await expect(page.locator('.cmc-status')).not.toContainText('Cached');
});
