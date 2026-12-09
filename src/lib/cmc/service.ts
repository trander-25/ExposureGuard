import 'server-only';
import { RequestCache } from './cache';
import { cmcRequest, CmcError } from './client';
import { normalizeQuotes } from './normalizers';
import { mapSchema } from './schemas';
import type { Catalog } from '@/lib/exposure/types';
import { requireRealCatalog, MAX_CATALOG_AGE_MS } from './catalog';

export const approvedRwaIds = [1, 2, 3, 7, 14, 86];
const cache = new RequestCache();
let cooldownUntil = 0;
let requestsThisHour = 0;
let hourStart = Date.now();
function budget() {
  if (Date.now() < cooldownUntil) throw new CmcError('UPSTREAM_COOLDOWN', 503);
  if (Date.now() - hourStart >= 3600000) {
    hourStart = Date.now();
    requestsThisHour = 0;
  }
  if (requestsThisHour >= 16) throw new CmcError('LOCAL_CREDIT_BUDGET', 429);
  requestsThisHour++;
}
function ttl(name: string, fallback: number, minimum: number) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= minimum
    ? Math.min(value, 86400) * 1000
    : fallback * 1000;
}
export async function getQuotes(): Promise<Catalog> {
  try {
    const result = await cache.get(
      'quotes',
      Math.min(ttl('CMC_QUOTES_TTL_SECONDS', 300, 300), MAX_CATALOG_AGE_MS),
      async () => {
        const map = await getAssetMap();
        const requested = new Set(approvedRwaIds);
        const candidates = map.assets.filter((asset) => asset.hasTokens);
        // Reserve room for actual ETF discovery, then fill the bounded batch with ranked assets.
        for (const asset of [
          ...candidates.filter((a) => a.assetType === 'etf').slice(0, 40),
          ...candidates,
        ]) {
          if (requested.size >= 250) break;
          requested.add(asset.rwaId);
        }
        budget();
        const response = await cmcRequest('/v5/real-world-assets/quotes/latest', {
          rwa_id: [...requested].join(','),
          convert: 'USD',
          skip_invalid: 'true',
        });
        return requireRealCatalog(normalizeQuotes(response.body, response.retrievedAt));
      },
    );
    return requireRealCatalog({ ...result.value, state: result.cached ? 'cached' : 'live' });
  } catch (error) {
    cooldownUntil = Date.now() + 60000;
    const code = error instanceof CmcError ? error.code : 'INVALID_RESPONSE';
    throw new CmcError(code, 503);
  }
}
export async function getAssetMap() {
  const result = await cache.get('map', ttl('CMC_METADATA_TTL_SECONDS', 86400, 3600), async () => {
    const queries: Record<string, string>[] = [
      { limit: '250', sort: 'rwa_rank' },
      { asset_type: 'etf', limit: '100', sort: 'rwa_rank' },
      {
        symbol: 'SPY,QQQ,IWM,VOO,IVV,TLT,GLD,IAU,SLV,SGOV,USFR,SHV,HYG,VTI,TQQQ,SQQQ',
        limit: '100',
      },
    ];
    const responses = await Promise.all(
      queries.map(async (params) => {
        budget();
        const response = await cmcRequest('/v5/real-world-assets/map', params);
        const parsed = mapSchema.parse(response.body);
        if (parsed.status.error_code !== 0) throw new CmcError('INVALID_RESPONSE', 502);
        return { ...response, parsed };
      }),
    );
    const unique = new Map(
      responses.flatMap((r) => r.parsed.data.rwa_assets).map((a) => [a.rwa_id, a]),
    );
    return {
      assets: [...unique.values()].map((a) => ({
        rwaId: a.rwa_id,
        name: a.name,
        symbol: a.symbol,
        assetType: a.asset_type,
        hasTokens: a.has_tokens === true,
      })),
      retrievedAt: responses[responses.length - 1].retrievedAt,
      responseTimestamp: responses[responses.length - 1].parsed.status.timestamp,
    };
  });
  return { ...result.value, state: result.cached ? 'cached' : 'live' };
}
