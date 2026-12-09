import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
const record = process.argv.includes('--record');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
await mkdir('docs/screenshots', { recursive: true });
await mkdir('docs/demo-recording', { recursive: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    ...(record
      ? { recordVideo: { dir: 'docs/demo-recording', size: { width: 1440, height: 900 } } }
      : {}),
  });
  const page = await context.newPage();
  const hold = async (ms) => {
    if (record) await page.waitForTimeout(ms);
  };
  await page.goto(process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001');
  await page.getByTestId('compare-trade').waitFor();
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await page.screenshot({ path: 'docs/screenshots/ai-home.png' });
  await hold(10000);
  await page.getByTestId('include-ai').check();
  const completed = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), {
    timeout: 65000,
  });
  await page.getByTestId('compare-trade').click();
  const response = await completed;
  const report = await response.json();
  assert.equal(report.ai.state, 'generated', report.ai.reason);
  await writeFile(
    'evidence/ai-ui-live.json',
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        httpStatus: response.status(),
        noRequestInterception: true,
        ...report,
      },
      null,
      2,
    ),
  );
  await page.locator('#impact').screenshot({ path: 'docs/screenshots/ai-report.png' });
  await hold(25000);
  await page.getByTestId('insight-sources').click();
  await page.screenshot({ path: 'docs/screenshots/ai-evidence.png' });
  await hold(20000);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'Data sources', exact: true }).click();
  await page.getByRole('tab', { name: 'Relationships', exact: true }).click();
  await page.getByRole('button', { name: 'Backed Assets', exact: true }).click();
  await page.screenshot({ path: 'docs/screenshots/ai-identity.png' });
  await hold(15000);
  await page.keyboard.press('Escape');
  for (const width of [1440, 1366, 1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
    await page.mouse.move(0, 0);
    await page.locator('#impact').screenshot({ path: `docs/screenshots/ai-viewport-${width}.png` });
  }
  const video = page.video();
  await context.close();
  if (video) {
    const original = await video.path();
    await video.saveAs('docs/demo-recording/exposureguard-ai-walkthrough.webm');
    await unlink(original);
  }
  console.log('Captured current bright UI with actual CMC and DeepSeek.');
} finally {
  await browser.close();
}
