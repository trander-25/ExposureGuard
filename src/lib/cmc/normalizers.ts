import { quotesSchema } from './schemas';
import type { Catalog, DataState, RwaToken, Support } from '@/lib/exposure/types';

// ID allowlist is deliberately narrow. CMC relationships alone do not prove an instrument's payoff.
export const supportedTokens: Record<
  number,
  { rwaId: number; issuerId: string; support: Support }
> = {
  37004: { rwaId: 14, issuerId: '6878977dcbbf471de3366e85', support: 'direct' },
  38029: { rwaId: 14, issuerId: '688ca4ccabae9b5b9fb3167a', support: 'direct' },
  36992: { rwaId: 2, issuerId: '6878977dcbbf471de3366e85', support: 'direct' },
  38093: { rwaId: 2, issuerId: '688ca4ccabae9b5b9fb3167a', support: 'direct' },
  38067: { rwaId: 86, issuerId: '688ca4ccabae9b5b9fb3167a', support: 'etf' },
  4705: { rwaId: 1, issuerId: '68904c24abae9b5b9fb35815', support: 'direct' },
  36994: { rwaId: 3, issuerId: '6878977dcbbf471de3366e85', support: 'direct' },
  38037: { rwaId: 3, issuerId: '688ca4ccabae9b5b9fb3167a', support: 'direct' },
  37056: { rwaId: 7, issuerId: '6878977dcbbf471de3366e85', support: 'direct' },
  38086: { rwaId: 7, issuerId: '688ca4ccabae9b5b9fb3167a', support: 'direct' },
};
export function normalizeQuotes(
  input: unknown,
  retrievedAt: string,
  state: DataState = 'live',
): Catalog {
  const response = quotesSchema.parse(input);
  if (response.status.error_code !== 0) throw new Error(`CMC status ${response.status.error_code}`);
  const tokens: RwaToken[] = [];
  const tokenIds = new Set<number>();
  const assetIds = new Set<number>();
  for (const a of response.data.rwa_assets) {
    if (assetIds.has(a.rwa_id)) throw new Error('Ambiguous duplicate RWA identifier.');
    assetIds.add(a.rwa_id);
    for (const t of a.tokens) {
      if (tokenIds.has(t.crypto_id)) throw new Error('Ambiguous token-to-asset mapping.');
      tokenIds.add(t.crypto_id);
      const rule = supportedTokens[t.crypto_id];
      const exposureSupportStatus =
        rule && rule.rwaId === a.rwa_id && rule.issuerId === t.issuer_id
          ? rule.support
          : 'unsupported';
      tokens.push({
        cryptoId: t.crypto_id,
        rwaId: a.rwa_id,
        name: t.name,
        symbol: t.symbol,
        issuerId: t.issuer_id,
        issuerName: t.issuer_name,
        marketPriceUsd: t.price,
        marketCap: t.market_cap,
        volume24h: t.volume_24h,
        sourceTimestamp: a.last_updated,
        dataQuality: [
          ...(t.price === null ? ['Market price unavailable.'] : []),
          ...(!t.issuer_id ? ['Issuer identity unavailable.'] : []),
          ...(!a.last_updated ? ['Source update time unavailable.'] : []),
        ],
        exposureSupportStatus,
        supportReason:
          exposureSupportStatus === 'unsupported'
            ? 'Payoff structure or mapping has not been reviewed. Underlying exposure remains unresolved.'
            : 'Estimated linear reference sensitivity using entered USD value; token terms and tracking differences apply.',
      });
    }
  }
  return {
    assets: response.data.rwa_assets.map((a) => ({
      rwaId: a.rwa_id,
      name: a.name,
      symbol: a.symbol,
      slug: a.slug,
      assetType: a.asset_type,
      source: 'CoinMarketCap RWA API',
      sourceTimestamp: a.last_updated,
    })),
    tokens,
    retrievedAt,
    responseTimestamp: response.status.timestamp,
    creditCount: response.status.credit_count,
    endpoint: '/v5/real-world-assets/quotes/latest',
    state,
    message: tokens.length ? null : 'CMC returned no token data for the requested assets.',
  };
}
