import type { Catalog, PortfolioPosition } from '@/lib/exposure/types';
const evidenceTimestamp = '2026-12-09T09:18:19.017Z';
const ondo = '688ca4ccabae9b5b9fb3167a';
const backed = '6878977dcbbf471de3366e85';
const rawAssets = [
  [1, 'Gold', 'GOLD', 'gold', 'commodity'],
  [2, 'Nvidia Corp', 'NVDA', 'nvidia', 'stock'],
  [3, 'Apple Inc.', 'AAPL', 'apple', 'stock'],
  [7, 'Microsoft Corp', 'MSFT', 'microsoft', 'stock'],
  [14, 'Tesla, Inc.', 'TSLA', 'tesla', 'stock'],
  [86, 'SPDR S&P 500 ETF Trust', 'SPY', 'spy', 'etf'],
] as const;
const rawTokens = [
  [37004, 14, 'TSLAX', 'Tesla tokenized stock (xStock)', backed, 'Backed Assets', 'direct'],
  [38029, 14, 'TSLAon', 'Tesla Tokenized Stock (Ondo)', ondo, 'Ondo Assets', 'direct'],
  [36992, 2, 'NVDAX', 'NVIDIA tokenized stock (xStock)', backed, 'Backed Assets', 'direct'],
  [38093, 2, 'NVDAon', 'NVIDIA Tokenized Stock (Ondo)', ondo, 'Ondo Assets', 'direct'],
  [38067, 86, 'SPYon', 'SPDR S&P 500 Tokenized ETF (Ondo)', ondo, 'Ondo Assets', 'etf'],
  [4705, 1, 'PAXG', 'PAX Gold', '68904c24abae9b5b9fb35815', 'Paxos', 'direct'],
  [36994, 3, 'AAPLX', 'Apple tokenized stock (xStock)', backed, 'Backed Assets', 'direct'],
  [38037, 3, 'AAPLon', 'Apple Tokenized Stock (Ondo)', ondo, 'Ondo Assets', 'direct'],
  [37056, 7, 'MSFTX', 'Microsoft tokenized stock (xStock)', backed, 'Backed Assets', 'direct'],
  [38086, 7, 'MSFTon', 'Microsoft Tokenized Stock (Ondo)', ondo, 'Ondo Assets', 'direct'],
] as const;
export const demoCatalog: Catalog = {
  assets: rawAssets.map(([rwaId, name, symbol, slug, assetType]) => ({
    rwaId,
    name,
    symbol,
    slug,
    assetType,
    source: 'CMC verified identity fixture; evidence/cmc-quotes.json',
    sourceTimestamp: null,
  })),
  tokens: rawTokens.map(
    ([cryptoId, rwaId, symbol, name, issuerId, issuerName, exposureSupportStatus]) => ({
      cryptoId,
      rwaId,
      symbol,
      name,
      issuerId,
      issuerName,
      exposureSupportStatus,
      marketPriceUsd: null,
      marketCap: null,
      volume24h: null,
      sourceTimestamp: null,
      dataQuality: ['Demo fixture: no current market quote.'],
      supportReason: 'Proportional reference sensitivity assumption; issuer terms apply.',
    }),
  ),
  state: 'demo',
  retrievedAt: null,
  responseTimestamp: evidenceTimestamp,
  creditCount: null,
  endpoint: '/v5/real-world-assets/quotes/latest',
  message: 'Local demo fixture. Identifiers verified against CMC; current prices unavailable.',
};
export const examplePositions: PortfolioPosition[] = [
  { positionId: 'example-nvidia', cryptoId: 36992, rwaId: 2, valueUsd: 4000 },
  { positionId: 'example-spy', cryptoId: 38067, rwaId: 86, valueUsd: 4000 },
  { positionId: 'example-gold', cryptoId: 4705, rwaId: 1, valueUsd: 2000 },
];
export const aiExamplePositions: PortfolioPosition[] = [
  { positionId: 'ai-nvidia', cryptoId: 36992, rwaId: 2, valueUsd: 3000 },
  { positionId: 'ai-tesla', cryptoId: 37004, rwaId: 14, valueUsd: 2000 },
  { positionId: 'ai-gold', cryptoId: 4705, rwaId: 1, valueUsd: 5000 },
];
