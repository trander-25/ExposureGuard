import { openDetails } from './browser-actions.mjs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
const record = process.argv.includes('--record');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
await mkdir('docs/screenshots', { recursive: true });
await mkdir('docs/demo-recording', { recursive: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
    ...(record
      ? { recordVideo: { dir: 'docs/demo-recording', size: { width: 1440, height: 1000 } } }
      : {}),
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const hold = (seconds) => (record ? page.waitForTimeout(seconds * 1000) : Promise.resolve());
  await page.goto(process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000');
  await page.getByText('Connecting to CoinMarketCap').waitFor({ state: 'hidden' });
  await page.screenshot({ path: 'docs/screenshots/ai-home.png' });
  await hold(12);
  await page.getByTestId('try-example').first().click();
  await page.locator('#workspace').scrollIntoViewIfNeeded();
  await hold(15);
  await page.getByTestId('compare-trade').click();
  await page.locator('#impact').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/ai-golden-impact.png' });
  await hold(20);
  await page.getByTestId('ai-consent').check();
  await page.getByTestId('ai-options').locator('summary').click();
  await page.getByTestId('ai-investigate').check();
  const requested = page.waitForResponse(
    (r) => r.url().endsWith('/api/analyst') && r.request().method() === 'POST',
    { timeout: 65000 },
  );
  await page.getByTestId('ai-explain').click();
  const response = await requested;
  const report = await response.json();
  await writeFile(
    'evidence/ai-ui-live.json',
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        request:
          'Real browser /api/analyst on the hypothetical NVIDIA/Tesla/gold example; no provider mocks',
        httpStatus: response.status(),
        ...report,
      },
      null,
      2,
    ),
  );
  assert.equal(report.ai?.state, 'generated', `Real UI analyst returned ${report.ai?.reason}`);
  await page.getByRole('heading', { name: 'What changed?', exact: true }).waitFor();
  await page.locator('.ai-summary').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/ai-report.png' });
  await hold(25);
  await openDetails(page, '.ai-report-details');
  await page.locator('.ai-execution > summary').click();
  await page.locator('.ai-execution').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/ai-execution.png' });
  await hold(10);
  await page.getByTestId('insight-sources').click();
  await page.locator('#ai-evidence-detail').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/ai-evidence.png' });
  await hold(15);
  await openDetails(page, '#detailed-analysis');
  await page.locator('.identity-section').scrollIntoViewIfNeeded();
  await openDetails(page, '#detailed-analysis');
  await page.locator('.identity-row').first().getByRole('button').last().click();
  await page.screenshot({ path: 'docs/screenshots/ai-identity.png' });
  await hold(10);
  const layout = [];
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    layout.push(
      await page.evaluate(() => ({
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        overflow: document.documentElement.scrollWidth > innerWidth,
      })),
    );
    if (!record) {
      await page.locator('.ai-summary').scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `docs/screenshots/ai-viewport-${width}.png`,
        fullPage: width === 390,
      });
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await hold(10);
  const video = page.video();
  await context.close();
  if (video) {
    const original = await video.path();
    const target = path.resolve('docs/demo-recording/exposureguard-ai-walkthrough.webm');
    await video.saveAs(target);
    if (
      path.resolve(original) !== target &&
      path.resolve(original).startsWith(path.resolve('docs/demo-recording') + path.sep)
    )
      await unlink(original);
  }
  await writeFile(
    'evidence/ai-browser-inspection.json',
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        layout,
        errors,
        model: 'deepseek-flash',
        aiState: report.ai.state,
        originalCmcCreditCount: report.sourceRequest?.originalRequestCreditCount,
        finalCompletionUsage: report.ai.usage,
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify({ aiState: report.ai.state, layout, errors, usage: report.ai.usage }));
} finally {
  await browser.close();
}
