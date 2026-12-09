import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { chooseToken } from './browser-actions.mjs';
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';
const out = 'docs/demo-recording';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
  recordVideo: { dir: out, size: { width: 1440, height: 900 } },
});
const page = await context.newPage();
const pause = (ms) => page.waitForTimeout(ms);
const steps = [];
const note = (name) => {
  steps.push({ name, at: new Date().toISOString() });
  console.log(name);
};
try {
  await page.goto(base);
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 40000 });
  await expect(page.getByTestId('holding-row')).toHaveCount(4);
  note('Actual initialized quantity portfolio and immediate comparison');
  await pause(4000);
  await page.getByRole('tab', { name: 'Issuer', exact: true }).click();
  await pause(2500);
  await page.getByRole('tab', { name: 'Asset class', exact: true }).click();
  await pause(2500);
  await page.getByRole('tab', { name: 'Underlying asset', exact: true }).click();
  await pause(2000);
  const done = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), { timeout: 65000 });
  await page.getByTestId('compare-trade').click();
  const report = await (await done).json();
  note(`Actual DeepSeek state: ${report.ai?.state || 'unavailable'}`);
  await page.locator('.ai-details').scrollIntoViewIfNeeded();
  await pause(4000);
  if (report.ai?.state === 'generated') {
    await page.getByTestId('insight-sources').click();
    await pause(3500);
    await page.keyboard.press('Escape');
  }
  await chooseToken(page, 'RWA token', 'XAUt');
  await page.getByLabel('Investment amount (USD)').fill('5000');
  await page.getByTestId('impact-underlying').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('impact-underlying')).toContainText('80.0%');
  note('Gold scenario: real relationships and local 80% result');
  await pause(4000);
  await chooseToken(page, 'RWA token', 'NVDAB');
  await page.getByLabel('Investment amount (USD)').fill('0');
  await expect(page.getByTestId('main-finding')).toHaveText('Your portfolio is unchanged.');
  await pause(2500);
  await page.getByLabel('Investment amount (USD)').fill('5000');
  await page.getByRole('button', { name: 'Edit PAXG', exact: true }).click();
  await page.getByLabel('Token quantity', { exact: true }).fill('1');
  await pause(2000);
  await page.getByTestId('save-holding').click();
  await pause(2500);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  note('Edit quantities and Undo without resetting saved positions');
  await pause(2000);
  await page.getByRole('link', { name: 'Explore', exact: true }).click();
  await page.getByLabel('Search tokens and assets').fill('Circle');
  await page.getByLabel('Issuer', { exact: true }).selectOption('6a2aed5097c45356b1a5f710');
  await pause(3500);
  await page.getByRole('link', { name: 'Simulate', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'RWA token', exact: true })).toContainText(
    'CRCLB',
  );
  await pause(3000);
  note('Explorer uses actual token identity to prepopulate simulation');
  await page.getByRole('link', { name: 'Data & API', exact: true }).click();
  await expect(page.getByTestId('actual-cmc-evidence')).toBeVisible();
  await page.locator('#evidence').scrollIntoViewIfNeeded();
  await pause(5000);
  note('Actual CMC HTTP/status/timestamps and limited response evidence');
  await page.getByRole('link', { name: 'Methodology', exact: true }).click();
  await page.locator('#simulation').scrollIntoViewIfNeeded();
  await pause(4000);
  await page.getByRole('link', { name: 'Portfolio', exact: true }).click();
  await expect(page.getByTestId('compare-trade')).toBeEnabled();
  await page.evaluate(() => scrollTo(0, 0));
  await pause(3500);
  note('Finished actual workflow; no trade or public publishing action');
} finally {
  await context.close();
  await page.video().saveAs(`${out}/exposure-guard-release.webm`);
  await writeFile(
    'evidence/release-demo-recording.json',
    JSON.stringify(
      {
        recordedAt: new Date().toISOString(),
        base,
        silent: true,
        size: '1440×900',
        source:
          'Actual browser recording with live CMC/DeepSeek calls; no provider replay or fabricated frames',
        steps,
      },
      null,
      2,
    ),
  );
  await browser.close();
}
