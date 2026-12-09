import nextEnv from '@next/env';
import { mkdir, writeFile } from 'node:fs/promises';

nextEnv.loadEnvConfig(process.cwd());
const apiKey = process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY;
if (!apiKey) throw new Error('CMC_API_KEY is not configured.');
const base = process.env.CMC_BASE_URL || 'https://pro-api.coinmarketcap.com';
if (base !== 'https://pro-api.coinmarketcap.com')
  throw new Error('Only the official CMC base URL is allowed.');
await mkdir('evidence', { recursive: true });
await mkdir('.cmc-cache', { recursive: true });
const summaries: unknown[] = [];
const evidenceTokenIds = new Set([
  36992, 38093, 38067, 4705, 36994, 38037, 37056, 38086, 28628, 38153, 39732,
]);
function fields(row: Record<string, unknown>, names: string[]) {
  return Object.fromEntries(names.filter((k) => k in row).map((k) => [k, row[k]]));
}
function excerpt(data: Record<string, unknown>) {
  if (!Array.isArray(data?.rwa_assets)) return {};
  return {
    rwa_assets: data.rwa_assets.map((asset: Record<string, unknown>) => ({
      ...fields(asset, ['rwa_id', 'name', 'symbol', 'slug', 'asset_type', 'last_updated']),
      ...(Array.isArray(asset.tokens)
        ? {
            tokens: asset.tokens
              .filter((t: Record<string, unknown>) => evidenceTokenIds.has(Number(t.crypto_id)))
              .map((t: Record<string, unknown>) =>
                fields(t, [
                  'crypto_id',
                  'symbol',
                  'name',
                  'issuer_id',
                  'issuer_name',
                  'price',
                  'market_cap',
                  'volume_24h',
                ]),
              ),
          }
        : {}),
    })),
  };
}
async function request(name: string, endpoint: string, params: Record<string, string>) {
  const url = new URL(endpoint, base);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  const response = await fetch(url, {
    headers: { 'X-CMC_PRO_API_KEY': apiKey! },
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.json();
  const status = body.status || {};
  const evidence = {
    method: 'GET',
    endpoint,
    params,
    httpStatus: response.status,
    retrievedAt: new Date().toISOString(),
    status: fields(status, ['timestamp', 'error_code', 'elapsed', 'credit_count']),
    sanitization:
      'Targeted field/token excerpt; no headers or account information. Extra tokens and aggregate quotes omitted.',
    data: excerpt(body.data),
  };
  // Small targeted identifier and token responses only; never headers or account information.
  await writeFile(`evidence/${name}.json`, JSON.stringify(evidence, null, 2));
  console.log(
    JSON.stringify({
      endpoint,
      httpStatus: response.status,
      status: evidence.status,
      dataKeys: Object.keys(body.data || {}),
    }),
  );
  summaries.push({
    endpoint,
    httpStatus: response.status,
    creditCount: status.credit_count ?? null,
  });
  if (!response.ok || Number(status.error_code) !== 0)
    throw new Error(`CMC request failed: HTTP ${response.status}, status ${status.error_code}`);
  return evidence;
}
const mapping = await request('cmc-map', '/v5/real-world-assets/map', {
  symbol: 'NVDA,GOLD,SPY,AAPL,MSFT,AMZN,GOOGL,AVGO,META,GOOG,TSLA,LLY',
  limit: '30',
});
const assets = mapping.data?.rwa_assets;
if (!Array.isArray(assets))
  throw new Error('Unexpected live map response; inspect sanitized evidence.');
console.log(
  JSON.stringify(
    assets.map((a: Record<string, unknown>) => ({
      rwa_id: a.rwa_id,
      name: a.name,
      symbol: a.symbol,
      asset_type: a.asset_type,
    })),
  ),
);
const selected = assets.filter((a: Record<string, unknown>) =>
  ['NVDA', 'GOLD', 'SPY', 'AAPL', 'MSFT'].includes(String(a.symbol)),
);
const quotes = await request('cmc-quotes', '/v5/real-world-assets/quotes/latest', {
  rwa_id: selected.map((a: Record<string, unknown>) => a.rwa_id).join(','),
  convert: 'USD',
});
await writeFile('.cmc-cache/smoke-quotes.json', JSON.stringify(quotes, null, 2));
console.log(
  JSON.stringify(
    quotes.data?.rwa_assets?.map((a: Record<string, unknown>) => ({
      rwa_id: a.rwa_id,
      symbol: a.symbol,
      last_updated: a.last_updated,
      tokenCount: Array.isArray(a.tokens) ? a.tokens.length : 0,
    })),
    null,
    2,
  ),
);
await writeFile('evidence/smoke-summary.json', JSON.stringify({ requests: summaries }, null, 2));
