import nextEnv from '@next/env';
import { mkdir, writeFile } from 'node:fs/promises';
nextEnv.loadEnvConfig(process.cwd());
const key = process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY;
if (!key) throw new Error('Configure CMC_API_KEY privately before capturing evidence.');
const records = [];
const pick = (row, names) =>
  Object.fromEntries(names.filter((name) => name in row).map((name) => [name, row[name]]));
async function request(endpoint, params) {
  const url = new URL(endpoint, 'https://pro-api.coinmarketcap.com');
  Object.entries(params).forEach(([name, value]) => url.searchParams.set(name, value));
  const started = performance.now();
  const response = await fetch(url, {
    headers: { 'X-CMC_PRO_API_KEY': key },
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  });
  const body = await response.json();
  if (!response.ok || Number(body.status?.error_code) !== 0)
    throw new Error(
      `CMC ${endpoint} returned HTTP ${response.status}; no successful evidence was fabricated.`,
    );
  const ids = new Set([4705, 5176, 36992, 40213, 40215]);
  records.push({
    method: 'GET',
    endpoint,
    params,
    httpStatus: response.status,
    retrievedAt: new Date().toISOString(),
    durationMs: Math.round(performance.now() - started),
    status: pick(body.status, ['timestamp', 'error_code', 'elapsed', 'credit_count']),
    data: {
      rwa_assets: body.data.rwa_assets.map((asset) => ({
        ...pick(asset, ['rwa_id', 'name', 'symbol', 'asset_type', 'last_updated']),
        ...(Array.isArray(asset.tokens)
          ? {
              tokens: asset.tokens
                .filter((token) => ids.has(Number(token.crypto_id)))
                .map((token) =>
                  pick(token, [
                    'crypto_id',
                    'name',
                    'symbol',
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
    },
  });
  console.log(
    JSON.stringify({
      endpoint,
      httpStatus: response.status,
      durationMs: records.at(-1).durationMs,
      creditCount: body.status.credit_count,
    }),
  );
  return body;
}
const mapping = await request('/v5/real-world-assets/map', {
  symbol: 'GOLD,NVDA,CRCL',
  limit: '10',
});
const rwaIds = mapping.data.rwa_assets.map((asset) => asset.rwa_id);
if (!rwaIds.length || rwaIds.length > 10)
  throw new Error('Expected a bounded actual map response.');
await request('/v5/real-world-assets/quotes/latest', {
  rwa_id: rwaIds.join(','),
  convert: 'USD',
  skip_invalid: 'true',
});
const evidence = {
  capturedAt: new Date().toISOString(),
  scope:
    'Actual authenticated CMC calls; selected relevant fields only. No headers, keys or account information. Historical evidence is not runtime fallback.',
  sourceFiles: ['src/lib/cmc/client.ts', 'src/lib/cmc/service.ts', 'src/lib/cmc/normalizers.ts'],
  requests: records,
};
const text = JSON.stringify(evidence, null, 2);
if (text.includes(key))
  throw new Error('Credential exclusion check failed; evidence was not written.');
await mkdir('evidence', { recursive: true });
await writeFile('evidence/submission-api.json', text);
