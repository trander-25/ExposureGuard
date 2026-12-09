import type {
  Allocation,
  AllocationChange,
  ETFComposition,
  PortfolioPosition,
  RwaToken,
  SimulationResult,
  UnderlyingAsset,
} from './types';
import { analyzePortfolio } from './engine';
import { valueSchema } from './validation';

export interface Trade {
  mode: 'add' | 'replace';
  cryptoId: number;
  amountUsd: number;
  sourcePositionId?: string;
}
export function compareAllocations(before: Allocation[], after: Allocation[]): AllocationChange[] {
  const ids = new Set([...before.map((x) => x.id), ...after.map((x) => x.id)]);
  return [...ids]
    .map((id) => {
      const b = before.find((x) => x.id === id),
        a = after.find((x) => x.id === id);
      return {
        id,
        name: (a || b)!.name,
        symbol: (a || b)!.symbol,
        beforeUsd: b?.valueUsd || 0,
        afterUsd: a?.valueUsd || 0,
        beforePercent: b?.weightPercent || 0,
        afterPercent: a?.weightPercent || 0,
        changeUsd: (a?.valueUsd || 0) - (b?.valueUsd || 0),
        changePp: (a?.weightPercent || 0) - (b?.weightPercent || 0),
        unresolved: (a || b)!.unresolved,
      };
    })
    .sort(
      (a, b) =>
        Math.abs(b.changePp) - Math.abs(a.changePp) ||
        Math.abs(b.changeUsd) - Math.abs(a.changeUsd),
    );
}
export function simulateTrade(
  positions: PortfolioPosition[],
  trade: Trade,
  tokens: RwaToken[],
  assets: UnderlyingAsset[],
  etfs: ETFComposition[],
  exposureMode: 'look-through' | 'reference' = 'look-through',
): SimulationResult {
  valueSchema.parse(trade.amountUsd);
  const token = tokens.find((t) => t.cryptoId === trade.cryptoId);
  if (!token) throw new Error('Select a token from the verified catalog.');
  const before = analyzePortfolio(positions, tokens, assets, etfs, exposureMode);
  // Resulting hypothetical positions are USD notionals, not executed token quantities.
  const next = positions.map((p): PortfolioPosition => ({
    positionId: p.positionId,
    cryptoId: p.cryptoId,
    rwaId: p.rwaId,
    valueUsd: p.valueUsd,
    inputMode: 'usd',
  }));
  if (trade.mode === 'replace') {
    const source = next.find((p) => p.positionId === trade.sourcePositionId);
    if (!source) throw new Error('Select the position to replace.');
    if (trade.amountUsd > source.valueUsd)
      throw new Error('Replacement amount exceeds the source position.');
    source.valueUsd -= trade.amountUsd;
  }
  const destination = next.find((p) => p.cryptoId === token.cryptoId && p.rwaId === token.rwaId);
  if (destination) destination.valueUsd += trade.amountUsd;
  else if (trade.amountUsd > 0) {
    let positionId = `trade-${token.cryptoId}`;
    while (next.some((p) => p.positionId === positionId)) positionId += '-new';
    next.push({
      positionId,
      cryptoId: token.cryptoId,
      rwaId: token.rwaId,
      valueUsd: trade.amountUsd,
    });
  }
  const resultingPositions = next.filter((p) => p.valueUsd > 0);
  const after = analyzePortfolio(resultingPositions, tokens, assets, etfs, exposureMode);
  const underlyingChanges = compareAllocations(
    before.underlyingAllocation,
    after.underlyingAllocation,
  );
  const issuerChanges = compareAllocations(before.issuerAllocation, after.issuerAllocation);
  const introducesUnderlying = after.underlyingAllocation.some(
    (a) => !a.unresolved && !before.underlyingAllocation.some((b) => b.id === a.id),
  );
  const introducesIssuer =
    !!token.issuerId && !before.issuerAllocation.some((a) => a.id === token.issuerId);
  const target = underlyingChanges.find((x) => x.id === `rwa:${token.rwaId}`);
  let explanation =
    token.exposureSupportStatus === 'unsupported'
      ? `${token.symbol} has an unverified payoff structure. Its value remains unresolved in the underlying view.`
      : introducesUnderlying
        ? 'This scenario introduces a new underlying exposure. Its issuer allocation is shown separately.'
        : 'This scenario adds no new underlying asset. A different token can carry exposure you already hold.';
  if (
    trade.mode === 'replace' &&
    target &&
    Math.abs(target.changeUsd) < 1e-8 &&
    Math.abs(target.changePp) < 1e-8
  )
    explanation = issuerChanges.every(
      (c) => Math.abs(c.changeUsd) < 1e-8 && Math.abs(c.changePp) < 1e-8,
    )
      ? 'This replacement leaves estimated underlying exposure and issuer allocation unchanged.'
      : 'Same underlying exposure. Different issuer allocation. This replacement changes the wrapper without changing the estimated asset exposure.';
  else if (
    target &&
    target.changePp > 1e-8 &&
    before.underlyingAllocation.some((a) => a.id === target.id)
  )
    explanation = `Your proposed purchase increases existing ${target.symbol} exposure by ${target.changePp.toFixed(2)} percentage points. A different token does not create a different underlying asset.`;
  return {
    positions: resultingPositions,
    before,
    after,
    underlyingChanges,
    issuerChanges,
    assetClassChanges: compareAllocations(before.assetClassAllocation, after.assetClassAllocation),
    introducesUnderlying,
    introducesIssuer,
    explanation,
  };
}
