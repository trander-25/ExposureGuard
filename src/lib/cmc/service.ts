import 'server-only';
import { RequestCache } from './cache';
import { cmcRequest, CmcError } from './client';
import { normalizeQuotes } from './normalizers';
import { mapSchema } from './schemas';
import type { Catalog } from '@/lib/exposure/types';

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
    const result = await cache.get('quotes', ttl('CMC_QUOTES_TTL_SECONDS', 300, 300), async () => {
      budget();
      const response = await cmcRequest('/v5/real-world-assets/quotes/latest', {
        rwa_id: approvedRwaIds.join(','),
        convert: 'USD',
      });
      return normalizeQuotes(response.body, response.retrievedAt);
    });
    return { ...result.value, state: result.cached ? 'cached' : 'live' };
  } catch (error) {
    cooldownUntil = Date.now() + 60000;
    const previous = cache.peek<Catalog>('quotes');
    const code = error instanceof CmcError ? error.code : 'INVALID_RESPONSE';
    if (previous)
      return {
        ...previous.value,
        state: 'cached',
        message: `Refresh unavailable (${code}). Showing previously retrieved data; inspect its age.`,
      };
    throw new CmcError(code, 503);
  }
}
export async function getAssetMap() {
  const result = await cache.get('map', ttl('CMC_METADATA_TTL_SECONDS', 86400, 3600), async () => {
    budget();
    const response = await cmcRequest('/v5/real-world-assets/map', {
      symbol: 'NVDA,GOLD,SPY,AAPL,MSFT,TSLA',
      limit: '10',
    });
    const parsed = mapSchema.parse(response.body);
    if (parsed.status.error_code !== 0) throw new CmcError('INVALID_RESPONSE', 502);
    return {
      assets: parsed.data.rwa_assets.map((a) => ({
        rwaId: a.rwa_id,
        name: a.name,
        symbol: a.symbol,
        assetType: a.asset_type,
      })),
      retrievedAt: response.retrievedAt,
      responseTimestamp: parsed.status.timestamp,
    };
  });
  return { ...result.value, state: result.cached ? 'cached' : 'live' };
}
