import type { Catalog, SimulationResult } from './types';
import type { Trade } from './simulation';
import { assetName } from './labels';
import { percent } from '../formatting';

function describeChange(label: string, before: number, after: number) {
  const delta = after - before;
  if (delta === 0) return `${label} stays unchanged.`;
  const direction = delta > 0 ? 'increases' : 'decreases';
  const from = percent(before, 1),
    to = percent(after, 1);
  if (from === to) return `${label} ${direction} by less than 0.1 percentage points.`;
  return `${label} ${direction} from ${from} to ${to}.`;
}

export function explainInvestment(result: SimulationResult, trade: Trade, catalog: Catalog) {
  const token = catalog.tokens.find((t) => t.cryptoId === trade.cryptoId);
  const asset = catalog.assets.find((a) => a.rwaId === token?.rwaId);
  const target = result.underlyingChanges.find((r) => r.id === `rwa:${token?.rwaId}`);
  const largestBefore = result.before.underlyingAllocation.find((r) => !r.unresolved);
  const largestAfter = result.after.underlyingAllocation.find((r) => !r.unresolved);
  const name = asset ? assetName(asset.symbol, asset.name) : 'the selected asset';
  if (trade.amountUsd === 0)
    return {
      title: 'Your portfolio is unchanged.',
      description: 'A zero investment leaves all exposure weights unchanged.',
      overlap: false,
    };
  if (!target || token?.exposureSupportStatus === 'unsupported')
    return {
      title: 'Some exposure remains unknown.',
      description:
        'The token’s payoff has not been reviewed. Its amount stays unresolved in the underlying view; known issuer and asset class relationships remain visible.',
      overlap: false,
    };
  const overlap = target.beforeUsd > 0;
  const sameToken = result.before.tokenAllocation.some((r) => r.id === String(trade.cryptoId));
  const concentration = describeChange(
    'Your largest underlying allocation',
    largestBefore?.weightPercent || 0,
    largestAfter?.weightPercent || 0,
  );
  const tied =
    largestAfter && largestAfter.valueUsd > 0
      ? result.after.underlyingAllocation
          .filter(
            (row) =>
              !row.unresolved && Math.abs(row.weightPercent - largestAfter.weightPercent) < 1e-8,
          )
          .map((row) => assetName(row.symbol, row.name))
          .sort((a, b) => a.localeCompare(b, 'en'))
      : [];
  const tie =
    tied.length > 1
      ? `${tied.length === 2 ? tied.join(' and ') : `${tied.length} assets`} tie at ${percent(largestAfter!.weightPercent, 1)}. `
      : '';
  return {
    title: overlap
      ? sameToken
        ? `More ${name}, same underlying asset.`
        : `Another token, shared ${name} exposure.`
      : `A new ${name} allocation.`,
    description: `${describeChange(`${name} exposure`, target.beforePercent, target.afterPercent)} ${concentration} ${tie}${result.introducesIssuer ? 'This also introduces a new token issuer.' : 'The token issuer is already represented in your portfolio.'}`,
    overlap,
  };
}
