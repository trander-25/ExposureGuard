import type {
  Allocation,
  Contribution,
  ETFComposition,
  ExposureReport,
  PortfolioPosition,
  RwaToken,
  UnderlyingAsset,
} from './types';
import { portfolioSchema } from './validation';

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export function analyzePortfolio(
  positions: PortfolioPosition[],
  tokens: RwaToken[],
  assets: UnderlyingAsset[],
  etfs: ETFComposition[],
  exposureMode: 'look-through' | 'reference' = 'look-through',
): ExposureReport {
  portfolioSchema.parse(positions);
  if (
    new Set(tokens.map((t) => t.cryptoId)).size !== tokens.length ||
    new Set(assets.map((a) => a.rwaId)).size !== assets.length
  )
    throw new Error('Conflicting duplicate CMC identities.');
  const tokenIndex = new Map(tokens.map((t) => [t.cryptoId, t]));
  const assetIndex = new Map(assets.map((a) => [a.rwaId, a]));
  const underlying = new Map<string, Allocation>();
  const issuers = new Map<string, Allocation>();
  const tokenRows = new Map<string, Allocation>();
  const categories = new Map<string, Allocation>();
  const referenceIds = new Set<number>();
  const warnings = new Set<string>();
  const totalValueUsd = sum(positions.map((p) => p.valueUsd));
  function put(
    map: Map<string, Allocation>,
    id: string,
    name: string,
    symbol: string,
    valueUsd: number,
    contribution?: Contribution,
    unresolved = false,
  ) {
    const row = map.get(id) || {
      id,
      name,
      symbol,
      valueUsd: 0,
      weightPercent: 0,
      directUsd: 0,
      indirectUsd: 0,
      unresolved,
      contributions: [],
    };
    row.valueUsd += valueUsd;
    if (contribution) {
      row.contributions.push(contribution);
      if (contribution.type === 'direct') row.directUsd += valueUsd;
      if (contribution.type === 'indirect') row.indirectUsd += valueUsd;
    }
    map.set(id, row);
  }
  for (const position of positions) {
    if (position.valueUsd === 0) continue;
    const token = tokenIndex.get(position.cryptoId);
    const identityValid = !!token && token.rwaId === position.rwaId;
    const asset = identityValid ? assetIndex.get(token.rwaId) : undefined;
    if (asset) referenceIds.add(asset.rwaId);
    const category = asset?.assetType || 'unknown';
    put(
      categories,
      category,
      category === 'unknown' ? 'Unknown asset class' : category.replaceAll('_', ' '),
      category,
      position.valueUsd,
      undefined,
      category === 'unknown',
    );
    const makeContribution = (
      id: string,
      type: Contribution['type'],
      weight: number,
      evidence: string,
    ): Contribution => ({
      positionId: position.positionId,
      cryptoId: position.cryptoId,
      tokenSymbol: token?.symbol || `Token #${position.cryptoId}`,
      underlyingId: id,
      type,
      valueUsd: position.valueUsd * weight,
      weight,
      evidence,
    });
    put(
      tokenRows,
      String(position.cryptoId),
      token?.name || `Unknown token #${position.cryptoId}`,
      token?.symbol || '?',
      position.valueUsd,
    );
    const issuerId = identityValid ? token.issuerId : null;
    put(
      issuers,
      issuerId || 'unknown',
      issuerId ? token!.issuerName || `Issuer ${issuerId}` : 'Unknown issuer',
      '',
      position.valueUsd,
    );
    if (!issuerId) warnings.add('Some positions have unknown issuer information.');
    const unresolved = (
      id: string,
      label: string,
      weight = 1,
      evidence = 'No supported proportional model.',
    ) => {
      put(
        underlying,
        id,
        label,
        '?',
        position.valueUsd * weight,
        makeContribution(id, 'unresolved', weight, evidence),
        true,
      );
    };
    if (!identityValid || !asset) {
      unresolved(
        `unknown:${position.cryptoId}`,
        `Unresolved mapping: ${token?.symbol || position.cryptoId}`,
      );
      warnings.add('Some token-to-asset mappings could not be verified.');
    } else if (token.exposureSupportStatus === 'unsupported') {
      unresolved(`unsupported:${token.cryptoId}`, `Unsupported instrument: ${token.symbol}`);
      warnings.add(token.supportReason);
    } else if (token.exposureSupportStatus === 'etf' && exposureMode === 'look-through') {
      const composition = etfs.find((e) => e.rwaId === token.rwaId);
      if (!composition) {
        unresolved(`etf:${token.rwaId}`, `Unknown ETF composition: ${asset.symbol}`);
        warnings.add(`ETF composition is unavailable for ${asset.symbol}.`);
        continue;
      }
      const weightTotal = sum(composition.holdings.map((h) => h.weight));
      if (
        composition.holdings.some((h) => !Number.isFinite(h.weight) || h.weight < 0) ||
        weightTotal > 1 + 1e-10 ||
        new Set(composition.holdings.map((h) => h.constituentId)).size !==
          composition.holdings.length
      )
        throw new Error(
          'ETF holdings must have unique identifiers and finite weights summing to at most 100%.',
        );
      for (const holding of composition.holdings) {
        const id = holding.rwaId ? `rwa:${holding.rwaId}` : `unmapped:${holding.constituentId}`;
        const evidence = `${composition.sourceUrl}; as of ${composition.asOfDate}; ${holding.mappingEvidence}`;
        if (holding.rwaId === null) unresolved(id, holding.name, holding.weight, evidence);
        else
          put(
            underlying,
            id,
            holding.name,
            holding.symbol,
            position.valueUsd * holding.weight,
            makeContribution(id, 'indirect', holding.weight, evidence),
          );
      }
      const residual = Math.max(0, 1 - weightTotal);
      if (residual > 1e-10) {
        unresolved(
          `residual:${token.rwaId}`,
          `Other undisclosed ${asset.symbol} holdings`,
          residual,
          `${composition.sourceUrl}; partial snapshot ${composition.asOfDate}`,
        );
        warnings.add(
          `${asset.symbol} look-through uses a partial snapshot dated ${composition.asOfDate}; undisclosed and unmapped holdings remain unresolved.`,
        );
      }
    } else {
      if (token.exposureSupportStatus === 'etf')
        warnings.add(
          'ETF reference exposure is grouped by the fund itself; constituent look-through is not included in this view.',
        );
      const id = `rwa:${asset.rwaId}`;
      put(
        underlying,
        id,
        asset.name,
        asset.symbol,
        position.valueUsd,
        makeContribution(
          id,
          'direct',
          1,
          `CMC rwa_id=${asset.rwaId}; crypto_id=${token.cryptoId}; proportional reference sensitivity assumption`,
        ),
      );
    }
  }
  function finish(map: Map<string, Allocation>): Allocation[] {
    return [...map.values()]
      .map((r) => ({ ...r, weightPercent: totalValueUsd ? (r.valueUsd / totalValueUsd) * 100 : 0 }))
      .sort((a, b) => b.valueUsd - a.valueUsd || a.id.localeCompare(b.id));
  }
  const underlyingAllocation = finish(underlying);
  const unresolvedExposureUsd = sum(
    underlyingAllocation.filter((r) => r.unresolved).map((r) => r.valueUsd),
  );
  const issuerAllocation = finish(issuers);
  const assetClassAllocation = finish(categories);
  const tokenAllocation = finish(tokenRows);
  const hhi = (rows: Allocation[]) =>
    sum(
      rows
        .filter((r) => !r.unresolved && r.id !== 'unknown')
        .map((r) => (r.weightPercent / 100) ** 2),
    );
  return {
    totalValueUsd,
    tokenAllocation,
    underlyingAllocation,
    issuerAllocation,
    assetClassAllocation,
    uniqueUnderlyingCount: referenceIds.size,
    uniqueIssuerCount: issuerAllocation.filter((r) => r.id !== 'unknown').length,
    concentration: {
      tokenHhi: hhi(tokenAllocation),
      knownUnderlyingHhi: hhi(underlyingAllocation),
      knownIssuerHhi: hhi(issuerAllocation),
      knownAssetClassHhi: hhi(assetClassAllocation),
    },
    duplicateExposureGroups: underlyingAllocation.filter(
      (r) => !r.unresolved && new Set(r.contributions.map((c) => c.cryptoId)).size > 1,
    ),
    unresolvedExposureUsd,
    dataCoveragePercent: totalValueUsd
      ? ((totalValueUsd - unresolvedExposureUsd) / totalValueUsd) * 100
      : 0,
    warnings: [...warnings],
  };
}
