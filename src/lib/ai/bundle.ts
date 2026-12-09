import { createHash } from 'node:crypto';
import type { Catalog } from '@/lib/exposure/types';
import { compositions } from '@/lib/etf/registry';
import { simulateTrade, type Trade } from '@/lib/exposure/simulation';
import { valuePositions } from '@/lib/exposure/valuation';
import type { PortfolioPosition } from '@/lib/exposure/types';
import type { Dimension, Evidence, Metric } from './contracts';

const safeSymbol = (s: string) => (/^[a-zA-Z.$-]{1,20}$/.test(s) ? s : 'Verified instrument');
export function buildEvidenceBundle(
  positions: PortfolioPosition[],
  trade: Trade,
  catalog: Catalog,
  now = Date.now(),
  exposureMode: 'reference' | 'look-through' = 'look-through',
) {
  const valuation = valuePositions(positions, catalog, now);
  if (!valuation.positions.some((p) => p.valueUsd > 0))
    throw new Error('No valued positions are available for analysis.');
  const result = simulateTrade(
    valuation.positions,
    trade,
    catalog.tokens,
    catalog.assets,
    compositions,
    exposureMode,
  );
  const snapshotId = createHash('sha256')
    .update(
      JSON.stringify({
        positions: valuation.positions,
        unresolved: valuation.unresolved.map((p) => p.position.cryptoId),
        trade,
        timestamp: catalog.responseTimestamp,
        version: 'analyst-v2',
        exposureMode,
      }),
    )
    .digest('hex')
    .slice(0, 20);
  const evidence: Evidence[] = [];
  const relevantIds = new Set([...positions.map((p) => p.cryptoId), trade.cryptoId]);
  for (const token of catalog.tokens.filter((t) => relevantIds.has(t.cryptoId))) {
    evidence.push({
      id: `cmc-${token.cryptoId}`,
      snapshotId,
      provider:
        catalog.state === 'demo'
          ? 'CMC-verified identity fixture (not a live request)'
          : 'CoinMarketCap',
      endpoint: catalog.endpoint,
      params: {
        rwa_id: catalog.assets
          .map((a) => a.rwaId)
          .sort((a, b) => a - b)
          .join(','),
        convert: 'USD',
      },
      httpStatus: catalog.state === 'demo' ? null : 200,
      responseTimestamp: catalog.responseTimestamp,
      retrievedAt: catalog.retrievedAt,
      cacheState: catalog.state,
      fields: {
        crypto_id: token.cryptoId,
        rwa_id: token.rwaId,
        issuer_id: token.issuerId,
        symbol: safeSymbol(token.symbol),
        asset_type: catalog.assets.find((a) => a.rwaId === token.rwaId)?.assetType ?? 'unknown',
        token_price_usd: token.marketPriceUsd,
        source_update: token.sourceTimestamp,
        support: token.exposureSupportStatus,
      },
    });
  }
  const sourceIds = evidence.map((e) => e.id);
  const portfolioInputs = valuation.positions.map((p, index) => ({
    id: `position-${index}`,
    crypto_id: p.cryptoId,
    rwa_id: p.rwaId,
    value_usd: p.valueUsd,
    input_mode: p.inputMode || 'usd',
    ...(p.inputMode === 'quantity' ? { quantity: p.quantity } : {}),
  }));
  evidence.push({
    id: 'input-values',
    snapshotId,
    provider: 'User-entered hypothetical portfolio / validated token valuation',
    endpoint: null,
    params: {},
    httpStatus: null,
    responseTimestamp: null,
    retrievedAt: new Date(now).toISOString(),
    cacheState: 'request-local',
    fields: {
      portfolio: portfolioInputs,
      proposed_crypto_id: trade.cryptoId,
      proposed_amount_usd: trade.amountUsd,
      mode: trade.mode,
      unvalued_quantities: valuation.unresolved.length,
    },
  });
  sourceIds.push('input-values');
  const hasEtf =
    exposureMode === 'look-through' &&
    catalog.tokens.some(
      (t) => relevantIds.has(t.cryptoId) && compositions.some((c) => c.rwaId === t.rwaId),
    );
  const etfSources = hasEtf ? ['etf-source'] : [];
  if (hasEtf)
    evidence.push({
      id: 'etf-source',
      snapshotId,
      provider: 'State Street',
      endpoint: null,
      params: {},
      httpStatus: null,
      responseTimestamp: compositions[0].asOfDate,
      retrievedAt: compositions[0].retrievedAt,
      cacheState: 'dated partial snapshot',
      fields: {
        url: compositions[0].sourceUrl,
        rwa_id: 86,
        disclosed_weight: 0.3579,
        unresolved_named_weight: 0.0388,
        undisclosed_weight: 0.6421,
      },
    });
  const metrics: Metric[] = [];
  function add(
    id: string,
    dimension: Dimension,
    label: string,
    unit: Metric['unit'],
    before: number,
    after: number,
    formula: string,
    sources = sourceIds,
  ) {
    const evidenceId = `calc-${id}`;
    metrics.push({
      id,
      dimension,
      label,
      unit,
      before,
      after,
      change: after - before,
      evidenceIds: [evidenceId, ...sources],
    });
    evidence.push({
      id: evidenceId,
      snapshotId,
      provider: 'ExposureGuard deterministic engine',
      endpoint: null,
      params: {},
      httpStatus: null,
      responseTimestamp: null,
      retrievedAt: new Date(now).toISOString(),
      cacheState: 'request-local calculation',
      formula,
      fields: { before, after, unit, sourceEvidenceIds: sources },
    });
  }
  add(
    'total',
    'portfolio',
    'Known portfolio value',
    'usd',
    result.before.totalValueUsd,
    result.after.totalValueUsd,
    'sum of valued entered notionals and valid token quantity × token-specific price',
  );
  add(
    'asset-count',
    'underlying',
    'Unique reference assets',
    'count',
    result.before.uniqueUnderlyingCount,
    result.after.uniqueUnderlyingCount,
    'count of distinct verified token reference rwa_id; excludes unresolved identities; not ETF constituent count',
  );
  add(
    'issuer-count',
    'issuer',
    'Known issuers',
    'count',
    result.before.uniqueIssuerCount,
    result.after.uniqueIssuerCount,
    'count of distinct non-null issuer_id',
  );
  add(
    'new-underlying',
    'underlying',
    'Introduces an underlying exposure',
    'boolean',
    0,
    Number(result.introducesUnderlying),
    'whether after has a known underlying exposure absent before',
  );
  add(
    'new-issuer',
    'issuer',
    'Introduces an issuer',
    'boolean',
    0,
    Number(result.introducesIssuer),
    'whether destination issuer_id is absent from the current portfolio',
  );
  const groups = [
    ['underlying', result.underlyingChanges],
    ['issuer', result.issuerChanges],
    ['asset_class', result.assetClassChanges],
  ] as const;
  for (const [dimension, rows] of groups)
    for (const [index, row] of rows.slice(0, 8).entries()) {
      const label =
        dimension === 'underlying' && row.symbol !== '?'
          ? safeSymbol(row.symbol)
          : row.name.slice(0, 90);
      const contributing = new Set(
        [...result.before.underlyingAllocation, ...result.after.underlyingAllocation]
          .filter((r) => r.id === row.id)
          .flatMap((r) => r.contributions.map((c) => c.cryptoId)),
      );
      const relevantSources =
        dimension === 'issuer'
          ? [
              'input-values',
              ...evidence.filter((e) => e.fields.issuer_id === row.id).map((e) => e.id),
            ]
          : dimension === 'underlying'
            ? [
                'input-values',
                ...evidence
                  .filter(
                    (e) =>
                      typeof e.fields.crypto_id === 'number' &&
                      contributing.has(e.fields.crypto_id),
                  )
                  .map((e) => e.id),
              ]
            : [
                'input-values',
                ...evidence.filter((e) => e.fields.asset_type === row.id).map((e) => e.id),
              ];
      add(
        `${dimension}-${index}`,
        dimension,
        `${label} allocation`,
        'percent',
        row.beforePercent,
        row.afterPercent,
        'group USD / known portfolio USD × 100; change is percentage points; dimensions are separate',
        [...relevantSources, ...(dimension === 'underlying' ? etfSources : [])],
      );
      add(
        `${dimension}-${index}-usd`,
        dimension,
        `${label} value`,
        'usd',
        row.beforeUsd,
        row.afterUsd,
        'sum of direct contributions and supported dated ETF contributions; unresolved buckets preserved',
        [...relevantSources, ...(dimension === 'underlying' ? etfSources : [])],
      );
    }
  add(
    'coverage',
    'coverage',
    'Resolved underlying coverage',
    'percent',
    result.before.dataCoveragePercent,
    result.after.dataCoveragePercent,
    'resolved USD / known portfolio USD × 100',
    [...sourceIds, ...etfSources],
  );
  add(
    'unresolved',
    'coverage',
    'Unresolved underlying value',
    'usd',
    result.before.unresolvedExposureUsd,
    result.after.unresolvedExposureUsd,
    'sum of unresolved supported-model buckets, excluding unvalued quantity positions',
    [...sourceIds, ...etfSources],
  );
  add(
    'unvalued-count',
    'coverage',
    'Quantity positions without a valid valuation',
    'count',
    valuation.unresolved.length,
    valuation.unresolved.length,
    'count of quantities excluded because their individual quotes are missing, stale or invalid',
  );
  add(
    'underlying-hhi',
    'underlying',
    'Known underlying HHI (unresolved excluded)',
    'hhi',
    result.before.concentration.knownUnderlyingHhi,
    result.after.concentration.knownUnderlyingHhi,
    'sum((resolved group USD / full known portfolio USD)^2); no redistribution of unresolved amounts',
    [...sourceIds, ...etfSources],
  );
  add(
    'issuer-hhi',
    'issuer',
    'Known issuer HHI (unknown issuer excluded)',
    'hhi',
    result.before.concentration.knownIssuerHhi,
    result.after.concentration.knownIssuerHhi,
    'sum((known issuer USD / full known portfolio USD)^2); unknown bucket excluded',
  );
  const limitations = [
    'Reference sensitivity estimates do not establish legal ownership, backing, solvency, liquidity, or a recommendation.',
    'Asset categories use the CMC reference asset_type; an ETF category is not a full constituent asset-class analysis.',
    'Blockchain/platform relationships are unavailable in the used response and remain unknown.',
    ...(catalog.state === 'demo'
      ? [
          'CMC is unavailable. This report uses a clearly labelled previously verified identity fixture and manually entered USD values.',
        ]
      : []),
    ...valuation.unresolved.map((p) => `Unvalued token ${p.position.cryptoId}: ${p.reason}`),
    ...result.after.warnings,
  ];
  return {
    snapshotId,
    sourceRequest: {
      endpoint: catalog.endpoint,
      params: {
        rwa_id: catalog.assets
          .map((a) => a.rwaId)
          .sort((a, b) => a - b)
          .join(','),
        convert: 'USD',
      },
      httpStatus: catalog.state === 'demo' ? null : 200,
      responseTimestamp: catalog.responseTimestamp,
      retrievedAt: catalog.retrievedAt,
      cacheState: catalog.state,
      originalRequestCreditCount: catalog.creditCount,
    },
    result,
    metrics,
    evidence,
    limitations,
    dataState: catalog.state,
    retrievedAt: catalog.retrievedAt,
    context: {
      snapshotId,
      objectiveScope: 'Hypothetical pre-trade RWA exposure only',
      exposureMode,
      portfolio: portfolioInputs,
      proposedCryptoId: trade.cryptoId,
      proposedRwaId: catalog.tokens.find((t) => t.cryptoId === trade.cryptoId)!.rwaId,
      proposedToken: safeSymbol(catalog.tokens.find((t) => t.cryptoId === trade.cryptoId)!.symbol),
      mode: trade.mode,
      // The model receives the same facts once; full request provenance remains in the response.
      metrics: metrics.map((m) => ({
        ...m,
        evidenceIds: m.evidenceIds.filter(
          (id) => id.startsWith('calc-') || id === 'input-values' || id === 'etf-source',
        ),
      })),
      evidence: evidence.map((e) => ({
        id: e.id,
        provider: e.provider,
        ...(e.formula ? { formula: e.formula } : {}),
        fields: Object.fromEntries(
          Object.entries(e.fields).filter(([key]) => key !== 'sourceEvidenceIds'),
        ),
      })),
      marketSource: {
        endpoint: catalog.endpoint,
        retrievedAt: catalog.retrievedAt,
        responseTimestamp: catalog.responseTimestamp,
        cacheState: catalog.state,
      },
      limitations,
    },
  };
}
export type EvidenceBundle = ReturnType<typeof buildEvidenceBundle>;
