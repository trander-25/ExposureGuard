import { openDetails } from './browser-actions.mjs';
import { chromium } from '@playwright/test';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  await mkdir('docs/screenshots', { recursive: true });
  await mkdir('docs/demo-recording', { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    recordVideo: { dir: 'docs/demo-recording', size: { width: 1440, height: 1000 } },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  // Presentation pacing is intentional: this is a screen recording, not a test wait.
  const hold = (seconds) =>
    page.waitForTimeout(process.argv.includes('--quick') ? 0 : seconds * 1000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000');
  await page.getByText('Connecting to CoinMarketCap').waitFor({ state: 'hidden' });
  await page.screenshot({ path: 'docs/screenshots/workspace-empty.png', fullPage: false });
  await hold(20);
  await openDetails(page, '#detailed-analysis');
  await page.getByTestId('load-etf-example').click();
  await page.locator('#workspace').scrollIntoViewIfNeeded();
  await hold(25);
  await page.getByTestId('compare-trade').click();
  await page.locator('#impact').waitFor();
  await page.locator('#impact').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/purchase-impact.png', fullPage: false });
  await page.screenshot({ path: 'docs/screenshots/desktop-full.png', fullPage: true });
  await hold(25);
  await page.getByRole('button', { name: 'Switch a holding', exact: true }).click();
  await page.getByTestId('compare-trade').click();
  await page.locator('#impact').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/replacement-impact.png' });
  await hold(20);
  await openDetails(page, '#detailed-analysis');
  await page.locator('#explorer summary').filter({ hasText: 'NVDA' }).click();
  await page.locator('#explorer').scrollIntoViewIfNeeded();
  await hold(15);
  await page.locator('#evidence > details > summary').click();
  await page.locator('#evidence').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/evidence.png', fullPage: false });
  await hold(20);
  const layout = [];
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    await page.evaluate(() => window.scrollTo(0, 0));
    layout.push(
      await page.evaluate(() => ({
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        overflow: document.documentElement.scrollWidth > innerWidth,
      })),
    );
    await page.screenshot({
      path: `docs/screenshots/viewport-${width}.png`,
      fullPage: width === 390,
    });
  }
  await writeFile(
    'evidence/browser-inspection.json',
    JSON.stringify(
      { checkedAt: new Date().toISOString(), viewportChecks: layout, runtimeErrors: errors },
      null,
      2,
    ),
  );
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await hold(10);
  console.log(JSON.stringify({ layout, errors }));
  const video = page.video();
  await context.close();
  if (video) {
    const original = await video.path();
    const target = path.resolve('docs/demo-recording/exposure-guard-walkthrough.webm');
    await video.saveAs(target);
    if (
      path.resolve(original) !== target &&
      path.resolve(original).startsWith(path.resolve('docs/demo-recording') + path.sep)
    )
      await unlink(original);
  }
} finally {
  await browser.close();
}
