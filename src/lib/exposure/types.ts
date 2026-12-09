export type DataState = 'live' | 'cached' | 'demo' | 'unavailable';
export type Support = 'direct' | 'etf' | 'unsupported';

export interface UnderlyingAsset {
  rwaId: number;
  name: string;
  symbol: string;
  slug: string;
  assetType: string;
  source: string;
  sourceTimestamp: string | null;
}
export interface RwaToken {
  cryptoId: number;
  rwaId: number;
  name: string;
  symbol: string;
  issuerId: string | null;
  issuerName: string | null;
  marketPriceUsd: number | null;
  marketCap: number | null;
  volume24h: number | null;
  sourceTimestamp: string | null;
  dataQuality: string[];
  exposureSupportStatus: Support;
  supportReason: string;
}
export interface PortfolioPosition {
  positionId: string;
  cryptoId: number;
  rwaId: number;
  valueUsd: number;
  inputMode?: 'usd' | 'quantity';
  quantity?: number;
}
export interface ETFHolding {
  constituentId: string;
  name: string;
  symbol: string;
  weight: number;
  rwaId: number | null;
  mappingEvidence: string;
}
export interface ETFComposition {
  fund: string;
  rwaId: number;
  asOfDate: string;
  retrievedAt: string;
  sourceUrl: string;
  complete: boolean;
  holdings: ETFHolding[];
}
export interface Contribution {
  positionId: string;
  cryptoId: number;
  tokenSymbol: string;
  underlyingId: string;
  type: 'direct' | 'indirect' | 'unresolved';
  valueUsd: number;
  weight: number;
  evidence: string;
}
export interface Allocation {
  id: string;
  name: string;
  symbol: string;
  valueUsd: number;
  weightPercent: number;
  directUsd: number;
  indirectUsd: number;
  unresolved: boolean;
  contributions: Contribution[];
}
export interface ExposureReport {
  totalValueUsd: number;
  tokenAllocation: Allocation[];
  underlyingAllocation: Allocation[];
  issuerAllocation: Allocation[];
  assetClassAllocation: Allocation[];
  uniqueUnderlyingCount: number;
  uniqueIssuerCount: number;
  concentration: {
    tokenHhi: number;
    knownUnderlyingHhi: number;
    knownIssuerHhi: number;
    knownAssetClassHhi: number;
  };
  duplicateExposureGroups: Allocation[];
  unresolvedExposureUsd: number;
  dataCoveragePercent: number;
  warnings: string[];
}
export interface Catalog {
  assets: UnderlyingAsset[];
  tokens: RwaToken[];
  state: DataState;
  retrievedAt: string | null;
  responseTimestamp: string | null;
  creditCount: number | null;
  endpoint: string;
  message: string | null;
  provenance?: {
    httpStatus: number;
    errorCode: number;
    params: Record<string, string>;
    excerpt: unknown;
  };
}
export interface AllocationChange {
  id: string;
  name: string;
  symbol: string;
  beforeUsd: number;
  afterUsd: number;
  beforePercent: number;
  afterPercent: number;
  changeUsd: number;
  changePp: number;
  unresolved: boolean;
}
export interface SimulationResult {
  positions: PortfolioPosition[];
  before: ExposureReport;
  after: ExposureReport;
  underlyingChanges: AllocationChange[];
  issuerChanges: AllocationChange[];
  assetClassChanges: AllocationChange[];
  introducesUnderlying: boolean;
  introducesIssuer: boolean;
  explanation: string;
}
