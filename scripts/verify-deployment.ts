import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { requireRealCatalog } from '../src/lib/cmc/catalog';
import { validateAiReport } from '../src/lib/ai/validate';
nextEnv.loadEnvConfig(process.cwd());
const frontend = 'https://exposure-guard-tranders-projects.vercel.app';
const backend = 'https://exposure-guard-api.onrender.com';
const deployEnv = await readFile('.env.deploy.local', 'utf8').catch(() => '');
const secrets = [
  process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY,
  process.env.DEEPSEEK_API_KEY,
  process.env.VERCEL_OIDC_TOKEN,
  deployEnv.match(/^RENDER_API_KEY=(.+)$/m)?.[1]?.trim(),
].filter((s): s is string => !!s);
const checks: { name: string; detail: unknown }[] = [];
const pass = (name: string, detail: unknown = true) => {
  checks.push({ name, detail });
  console.log(`PASS ${name}`);
};
function noSecrets(body: string) {
  assert.ok(
    !secrets.some((secret) => body.includes(secret)),
    'No configured credential may appear in a public response',
  );
}
async function response(url: string, init?: RequestInit) {
  const result = await fetch(url, { ...init, signal: AbortSignal.timeout(90000) });
  const body = await result.text();
  noSecrets(body);
  return { result, body };
}
await mkdir('evidence/deployment', { recursive: true });
await mkdir('docs/screenshots/deployment', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let passed = false;
const errors: string[] = [];
try {
  const health = [];
  for (const base of [backend, frontend]) {
    const { result, body } = await response(base + '/api/health');
    assert.equal(result.status, 200);
    const value = JSON.parse(body);
    assert.ok(value.cmcConfigured && value.deepseekConfigured && !value.demoFallbackEnabled);
    health.push({ base, httpStatus: result.status, ...value });
  }
  pass('Backend and proxied frontend report configured real-only APIs', health);
  const catalogs = await Promise.all(
    [frontend, backend].map(async (base) => {
      const { result, body } = await response(base + '/api/quotes');
      assert.equal(result.status, 200);
      return requireRealCatalog(JSON.parse(body));
    }),
  );
  assert.equal(catalogs[0].responseTimestamp, catalogs[1].responseTimestamp);
  for (const id of [4705, 5176, 36992, 40213, 40215])
    assert.ok(catalogs[0].tokens.some((t) => t.cryptoId === id));
  pass('Actual frontend quotes match the Render snapshot and required token identities', {
    assets: catalogs[0].assets.length,
    tokens: catalogs[0].tokens.length,
    sourceTimestamp: catalogs[0].responseTimestamp,
    upstreamStatus: catalogs[0].provenance?.httpStatus,
  });
  for (const base of [backend, frontend]) {
    const allowed = await fetch(base + '/api/analyst', {
      method: 'OPTIONS',
      headers: {
        Origin: frontend,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type',
      },
    });
    assert.equal(allowed.status, 204);
    assert.equal(allowed.headers.get('access-control-allow-origin'), frontend);
    assert.equal(allowed.headers.get('access-control-allow-credentials'), 'true');
    assert.ok(allowed.headers.get('vary')?.includes('Origin'));
    const denied = await fetch(base + '/api/analyst', {
      method: 'OPTIONS',
      headers: { Origin: 'https://unapproved.example', 'Access-Control-Request-Method': 'POST' },
    });
    assert.equal(denied.status, 403);
    assert.notEqual(denied.headers.get('access-control-allow-origin'), '*');
  }
  pass('Exact-origin preflight works on both services; unapproved origins are rejected');
  const routes = [];
  for (const route of ['/', '/explore', '/methodology', '/data', '/guide']) {
    const { result } = await response(frontend + route);
    assert.equal(result.status, 200);
    routes.push(route);
  }
  pass('All public page routes support direct navigation', routes);
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(frontend);
  await expect(page.getByTestId('compare-trade')).toBeEnabled({ timeout: 90000 });
  await expect(page.getByTestId('holding-row')).toHaveCount(4);
  await expect(page.getByTestId('impact-underlying')).toContainText('46.7%');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(Array.from(document.images).map((i) => i.decode()));
  });
  await page.screenshot({ path: 'docs/screenshots/deployment/portfolio-1440.png', fullPage: true });
  const done = page.waitForResponse((r) => r.url().endsWith('/api/analyst'), { timeout: 90000 });
  await page.getByTestId('compare-trade').click();
  const ai = await done;
  const raw = await ai.text();
  noSecrets(raw);
  const report = JSON.parse(raw);
  assert.equal(ai.status(), 200);
  assert.equal(report.ai.state, 'generated');
  validateAiReport(report.ai.report, report);
  assert.ok(Math.abs(report.result.after.concentration.knownUnderlyingHhi - 0.44) < 1e-8);
  await expect(page.getByTestId('ai-summary')).toBeVisible();
  const cookie = (await context.cookies()).find((c) => c.name === 'eg-analyst-session');
  assert.ok(cookie?.httpOnly && cookie.secure && cookie.sameSite === 'Strict');
  pass(
    'Actual DeepSeek response validates through the production proxy; session cookie is Secure, HttpOnly and SameSite=Strict',
    {
      snapshotId: report.snapshotId,
      sourceTimestamp: report.market?.responseTimestamp || catalogs[0].responseTimestamp,
      aiState: report.ai.state,
      cookieFlags: { secure: cookie.secure, httpOnly: cookie.httpOnly, sameSite: cookie.sameSite },
    },
  );
  const scripts = await page
    .locator('script[src]')
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLScriptElement).src));
  const firstParty = [...new Set(scripts)].filter((src) => new URL(src).origin === frontend);
  for (const src of firstParty) {
    const { result } = await response(src);
    assert.equal(result.status, 200);
  }
  pass(
    'Public HTML, market/AI responses and loaded first-party scripts contain no configured credential',
    { scriptCount: firstParty.length },
  );
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  await page.screenshot({ path: 'docs/screenshots/deployment/portfolio-390.png', fullPage: true });
  assert.deepEqual(errors, []);
  pass('Mobile page has no horizontal overflow or uncaught browser error');
  passed = true;
  await context.close();
} finally {
  await writeFile(
    'evidence/deployment/public-verification.json',
    JSON.stringify(
      {
        passed,
        verifiedAt: new Date().toISOString(),
        frontend,
        backend,
        scope:
          'Actual public deployment, real CMC and DeepSeek, no fulfilled provider routes or fabricated responses',
        checks,
        errors,
      },
      null,
      2,
    ),
  );
  await browser.close();
}
