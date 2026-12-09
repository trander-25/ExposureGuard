import { openDetails, chooseToken } from './browser-actions.mjs';
import nextEnv from '@next/env';
import { chromium, expect as baseExpect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { aiExamplePositions } from '../src/data/examples';
import { requireRealCatalog } from '../src/lib/cmc/catalog';
import { supportedTokens, normalizeQuotes } from '../src/lib/cmc/normalizers';
import { validateAiReport } from '../src/lib/ai/validate';
import type { EvidenceBundle } from '../src/lib/ai/bundle';

nextEnv.loadEnvConfig(process.cwd());
const expect = baseExpect.configure({ timeout: 45000 });
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
const checks: { name: string; details: unknown }[] = [];
const record = (name: string, details: unknown = true) => {
  checks.push({ name, details });
  console.log(`PASS ${name}`);
};
const json = async (url: string) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(35000), cache: 'no-store' });
  assert.equal(response.status, 200, `Real HTTP request failed: ${url}`);
  return response.json();
};
const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);
const asset = (body: EvidenceBundle, phase: 'before' | 'after', id: string) =>
  body.result[phase].underlyingAllocation.find((r) => r.id === id)!;
const health = await json(`${base}/api/health`);
assert.equal(health.dataPolicy, 'real-only');
assert.equal(health.demoFallbackEnabled, false);
assert.equal(health.cmcConfigured, true);
assert.equal(health.deepseekConfigured, true);
record('Production real-only configuration', health);
const catalog = requireRealCatalog(await json(`${base}/api/quotes`));
record('Actual CMC-backed catalog with fresh retrieval', {
  state: catalog.state,
  retrievedAt: catalog.retrievedAt,
  responseTimestamp: catalog.responseTimestamp,
  tokens: catalog.tokens.length,
});

// Independent direct provider request. Credentials are sent only to the fixed CMC host.
const rawResponse = await fetch(
  'https://pro-api.coinmarketcap.com/v5/real-world-assets/quotes/latest?rwa_id=1,2,3,7,14,86&convert=USD',
  {
    headers: {
      'X-CMC_PRO_API_KEY': process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY || '',
    },
    signal: AbortSignal.timeout(30000),
    cache: 'no-store',
  },
);
assert.equal(rawResponse.status, 200);
const raw = await rawResponse.json();
const independent = requireRealCatalog(normalizeQuotes(raw, new Date().toISOString()));
for (const [id, rule] of Object.entries(supportedTokens)) {
  const direct = independent.tokens.find((t) => t.cryptoId === Number(id));
  const app = catalog.tokens.find((t) => t.cryptoId === Number(id));
  assert.ok(direct && app, `Missing reviewed identity ${id}`);
  assert.equal(app.rwaId, direct.rwaId);
  assert.equal(app.issuerId, direct.issuerId);
  assert.equal(app.rwaId, rule.rwaId);
  assert.equal(app.issuerId, rule.issuerId);
}
record('Ten app token/underlying/issuer mappings match independent live CMC response', {
  httpStatus: rawResponse.status,
  status: raw.status,
  retrievedAt: independent.retrievedAt,
  reviewedTokens: independent.tokens
    .filter((t) => supportedTokens[t.cryptoId])
    .map((t) => ({
      cryptoId: t.cryptoId,
      rwaId: t.rwaId,
      issuerId: t.issuerId,
      priceUsd: t.marketPriceUsd,
      sourceTimestamp: t.sourceTimestamp,
    })),
});
const map = await json(`${base}/api/assets?q=NVIDIA`);
assert.ok(map.assets.some((a: { rwaId: number }) => a.rwaId === 2));
record('Live CMC asset lookup', { state: map.state, responseTimestamp: map.responseTimestamp });

await mkdir('evidence', { recursive: true });
await mkdir('docs/screenshots', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let child: ChildProcess | undefined;
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors: string[] = [];
  const requests: { path: string; status: number }[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.url().startsWith(base + '/api/'))
      requests.push({ path: new URL(r.url()).pathname, status: r.status() });
  });
  await page.goto(base);
  await expect(page.getByTestId('try-example').first()).toBeEnabled();
  await expect(page.locator('.data-strip')).toContainText('CoinMarketCap');
  await page.getByTestId('try-example').first().click();
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('41.67%');
  await expect(page.locator('#impact')).toContainText('+11.67 pp');
  record('Real browser golden add-capital scenario');
  await page.getByTestId('ai-consent').check();
  await page.getByTestId('ai-options').locator('summary').click();
  await page.getByTestId('ai-investigate').check();
  const pending = page.waitForResponse(
    (r) => r.url().endsWith('/api/analyst') && r.request().method() === 'POST',
    { timeout: 65000 },
  );
  await page.getByTestId('ai-explain').click();
  const aiResponse = await pending;
  assert.equal(aiResponse.status(), 200);
  const report = await aiResponse.json();
  await writeFile(
    'evidence/real-system-ai.json',
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        noRequestInterception: true,
        httpStatus: aiResponse.status(),
        ...report,
      },
      null,
      2,
    ),
  );
  assert.ok(['live', 'cached'].includes(report.dataState));
  assert.equal(report.ai.state, 'generated', report.ai.reason);
  validateAiReport(report.ai.report, report);
  assert.equal(report.result.before.totalValueUsd, 10000);
  assert.equal(report.result.after.totalValueUsd, 12000);
  near(asset(report, 'before', 'rwa:2').weightPercent, 30);
  near(asset(report, 'after', 'rwa:2').weightPercent, (100 * 5000) / 12000);
  assert.equal(report.result.after.uniqueUnderlyingCount, 3);
  assert.equal(report.result.after.uniqueIssuerCount, 3);
  const tools = report.ai.execution.filter((e: { step: string }) =>
    e.step.startsWith('Read-only tool executed:'),
  );
  assert.ok(tools.length > 0 && tools.length <= 4);
  record('Real DeepSeek Flash report, owned citations and bounded native tools', {
    snapshotId: report.snapshotId,
    dataState: report.dataState,
    returnedModel: report.ai.returnedModel,
    finalCompletionUsage: report.ai.usage,
    tools,
  });
  await expect(page.getByRole('heading', { name: 'What changed?', exact: true })).toBeVisible();
  await page.locator('.ai-summary').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/screenshots/real-only-report.png' });
  await page.getByTestId('insight-sources').click();
  await expect(page.locator('#ai-evidence-detail')).toContainText(report.snapshotId);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    if (width === 390) {
      await page.getByRole('button', { name: 'Close sources' }).click();
      await page.locator('.ai-summary').scrollIntoViewIfNeeded();
      await page.screenshot({ path: 'docs/screenshots/real-only-mobile.png' });
    }
    if (width !== 320)
      assert.deepEqual(
        (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze())
          .violations,
        [],
      );
  }
  record('Actual generated report, evidence, desktop/mobile accessibility and layout');
  await page.setViewportSize({ width: 1440, height: 1000 });
  const aiCount = requests.filter((r) => r.path === '/api/analyst').length;
  await page.reload();
  await expect(page.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await expect(page.getByTestId('try-example').first()).toBeEnabled();
  assert.equal(requests.filter((r) => r.path === '/api/analyst').length, aiCount);
  record('Portfolio persists; reload makes no automatic paid AI request');
  await page.getByRole('button', { name: 'Switch a holding', exact: true }).click();
  await page.getByLabel('Position to reduce').selectOption('ai-nvidia');
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('Same underlying exposure');
  await expect(page.locator('#impact')).toContainText('$10,000');
  await expect(page.locator('#impact')).toContainText('30.00%');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download report' }).click();
  const { readFile } = await import('node:fs/promises');
  const exported = JSON.parse(await readFile((await (await download).path())!, 'utf8'));
  assert.ok(['live', 'cached'].includes(exported.sources.dataState));
  assert.equal(exported.after.totalValueUsd, 10000);
  record('Real-catalog replacement and exported provenance');

  await openDetails(page, '#detailed-analysis');
  await page.getByTestId('load-etf-example').click();
  await page.getByTestId('compare-trade').click();
  await expect(page.locator('#impact')).toContainText('51.69%');
  await expect(page.locator('#impact')).toContainText('72.76%');
  record(
    'Preserved ETF look-through uses real CMC identities and an explicitly dated, partial State Street snapshot',
  );

  const appleResponse = await context.request.post(`${base}/api/analyst`, {
    data: {
      positions: aiExamplePositions,
      trade: { mode: 'add', cryptoId: 36994, amountUsd: 2000 },
      objective: 'trade-offs',
      consent: true,
      investigate: false,
    },
    timeout: 65000,
  });
  assert.equal(appleResponse.status(), 200);
  const apple = await appleResponse.json();
  await writeFile(
    'evidence/real-system-apple.json',
    JSON.stringify(
      { capturedAt: new Date().toISOString(), httpStatus: appleResponse.status(), ...apple },
      null,
      2,
    ),
  );
  assert.equal(apple.ai.state, 'generated', apple.ai.reason);
  validateAiReport(apple.ai.report, apple);
  assert.equal(apple.result.after.uniqueUnderlyingCount, 4);
  assert.equal(apple.result.after.uniqueIssuerCount, 2);
  record('Second real AI scenario: new underlying from an existing issuer', {
    snapshotId: apple.snapshotId,
    finalCompletionUsage: apple.ai.usage,
  });
  await context.close();

  const manual = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const entry = await manual.newPage();
  const loaded = entry.waitForResponse((r) => r.url().endsWith('/api/quotes'));
  await entry.goto(base);
  const entryCatalog = requireRealCatalog(await (await loaded).json());
  await expect(entry.getByTestId('try-example').first()).toBeEnabled();
  await entry.getByRole('button', { name: 'Clear portfolio', exact: true }).click();
  await entry.getByTestId('build-portfolio').click();
  const form = entry.locator('.add-form');
  await chooseToken(entry, 'Token you own', 'PAXG');
  await form.getByLabel('Value or quantity').selectOption('quantity');
  await form.getByLabel('Number of tokens', { exact: true }).fill('2');
  await form.getByRole('button', { name: 'Save holding' }).click();
  await expect(entry.getByLabel('Quantity for PAXG')).toHaveValue('2');
  const quote = entryCatalog.tokens.find((t) => t.cryptoId === 4705)!;
  assert.ok(quote.marketPriceUsd && quote.sourceTimestamp);
  await expect(entry.locator('.portfolio-summary')).toContainText(
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(2 * quote.marketPriceUsd),
  );
  await entry.getByRole('button', { name: 'Add holding', exact: true }).click();
  await form.getByLabel('Value or quantity').selectOption('usd');
  await chooseToken(entry, 'Token you own', 'NVDAX');
  await form.getByLabel('Holding value (USD)').fill('3000');
  await form.getByRole('button', { name: 'Save holding' }).click();
  await expect(entry.getByLabel('USD value for NVDAX')).toHaveValue('3000');
  await entry.getByLabel('USD value for NVDAX').fill('3100');
  await entry.getByLabel('USD value for NVDAX').press('Tab');
  await entry.reload();
  await expect(entry.getByLabel('USD value for NVDAX')).toHaveValue('3100');
  await expect(entry.getByLabel('Quantity for PAXG')).toHaveValue('2');
  await entry.getByRole('button', { name: 'Remove NVDAX' }).click();
  await expect(entry.getByLabel('USD value for NVDAX')).toHaveCount(0);
  record('Manual mobile builder, actual token quantity price, USD edit/remove and persistence', {
    cryptoId: quote.cryptoId,
    quantity: 2,
    priceUsd: quote.marketPriceUsd,
    calculatedUsd: 2 * quote.marketPriceUsd,
    sourceTimestamp: quote.sourceTimestamp,
  });
  await manual.close();

  async function startFailureServer(missing: 'cmc' | 'deepseek') {
    child = spawn(
      process.execPath,
      ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3002'],
      {
        env: {
          ...process.env,
          ...(missing === 'cmc'
            ? { CMC_API_KEY: '', COINMARKETCAP_API_KEY: '' }
            : { DEEPSEEK_API_KEY: '' }),
        },
        stdio: 'ignore',
        windowsHide: true,
      },
    );
    for (let attempt = 0; attempt < 50; attempt++) {
      try {
        const status = await json('http://127.0.0.1:3002/api/health');
        assert.equal(status[missing === 'cmc' ? 'cmcConfigured' : 'deepseekConfigured'], false);
        return;
      } catch {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
    throw new Error(
      'Failure-isolation production server did not start with the expected missing credential',
    );
  }
  async function stopFailureServer() {
    if (!child || child.exitCode !== null) return;
    const stopped = once(child, 'exit');
    child.kill();
    await stopped;
    child = undefined;
  }
  await startFailureServer('cmc');
  const fail = await browser.newContext();
  const failurePage = await fail.newPage();
  await failurePage.goto('http://127.0.0.1:3002');
  await expect(failurePage.locator('.data-strip')).toContainText('Market data unavailable');
  await expect(failurePage.getByTestId('try-example').first()).toBeDisabled();
  await expect(failurePage.getByTestId('compare-trade')).toBeDisabled();
  assert.equal(
    await failurePage.evaluate(() => localStorage.getItem('exposure-guard:portfolio:v1')),
    null,
  );
  await expect(failurePage.locator('.position-row')).toHaveCount(0);
  const blocked = await fail.request.post('http://127.0.0.1:3002/api/analyst', {
    data: {
      positions: aiExamplePositions,
      trade: { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
      consent: true,
    },
  });
  assert.equal(blocked.status(), 503);
  const blockedBody = await blocked.json();
  assert.equal(blockedBody.ai, undefined);
  await failurePage.screenshot({ path: 'docs/screenshots/real-only-cmc-unavailable.png' });
  record(
    'Actual missing-CMC production configuration returns 503; UI blocks analysis; no demo replacement',
    { httpStatus: blocked.status(), body: blockedBody },
  );
  await fail.close();
  await stopFailureServer();

  await startFailureServer('deepseek');
  const noAi = await browser.newContext();
  const noAiPage = await noAi.newPage();
  await noAiPage.goto('http://127.0.0.1:3002');
  await expect(noAiPage.getByTestId('try-example').first()).toBeEnabled();
  await noAiPage.getByTestId('try-example').first().click();
  await noAiPage.getByTestId('compare-trade').click();
  await noAiPage.getByTestId('ai-consent').check();
  await noAiPage.getByTestId('ai-explain').click();
  await expect(noAiPage.locator('#ai-analyst')).toContainText('AI_KEY_NOT_CONFIGURED');
  await expect(noAiPage.locator('#impact')).toContainText('+11.67 pp');
  await expect(noAiPage.getByRole('button', { name: 'Retry insights' })).toBeVisible();
  await noAiPage.locator('#ai-analyst').scrollIntoViewIfNeeded();
  await noAiPage.screenshot({ path: 'docs/screenshots/commercial-ai-unavailable.png' });
  await expect(noAiPage.getByRole('heading', { name: 'What changed?', exact: true })).toHaveCount(
    0,
  );
  record(
    'Actual missing-DeepSeek production configuration preserves real-CMC calculations without fake AI',
  );
  await noAi.close();
  await stopFailureServer();
  assert.deepEqual(errors, []);
  record('No uncaught runtime errors', { errors, actualApplicationRequests: requests });
  await writeFile(
    'evidence/real-system-verification.json',
    JSON.stringify(
      {
        verifiedAt: new Date().toISOString(),
        base,
        mode: 'Real upstream HTTP + actual production browsers. No network interception, route fulfillment, canned provider response or test fixture import.',
        checks,
      },
      null,
      2,
    ),
  );
  console.log(`ALL ${checks.length} REAL-SYSTEM CHECKS PASSED`);
} finally {
  child?.kill();
  await browser.close();
}
