import type { Catalog, PortfolioPosition } from '@/lib/exposure/types';
import { valuePositions } from '@/lib/exposure/valuation';
/** Allocation targets are hypothetical. Identities and quantities use verified CMC quotes. */
export function resolveStarterPortfolio(catalog: Catalog) {
  if (!['live', 'cached'].includes(catalog.state)) return null;
  const fresh = catalog.tokens.filter(
    (t) =>
      t.exposureSupportStatus === 'direct' &&
      t.issuerId &&
      t.marketPriceUsd &&
      !valuePositions(
        [
          {
            positionId: 'quote-check',
            cryptoId: t.cryptoId,
            rwaId: t.rwaId,
            inputMode: 'quantity',
            quantity: 1,
            valueUsd: 0,
          },
        ],
        catalog,
      ).unresolved.length,
  );
  const gold = fresh.find((t) => t.cryptoId === 4705);
  const secondGold =
    fresh.find((t) => t.cryptoId === 5176) ||
    fresh.find((t) => t.rwaId === gold?.rwaId && t.cryptoId !== gold?.cryptoId);
  const nvidiaAsset = catalog.assets.find((a) => a.symbol === 'NVDA' && a.assetType === 'stock');
  const nvidia =
    fresh.find((t) => t.cryptoId === 36992 && t.rwaId === nvidiaAsset?.rwaId) ||
    fresh.find((t) => t.rwaId === nvidiaAsset?.rwaId);
  const circleId = catalog.assets.find(
    (a) => a.symbol === 'CRCL' && a.assetType === 'stock',
  )?.rwaId;
  const other =
    fresh.find((t) => t.cryptoId === 40213 && t.rwaId === circleId) ||
    fresh.find((t) => t.rwaId === circleId) ||
    fresh.find((t) => t.cryptoId === 37004) ||
    fresh.find(
      (t) =>
        t.rwaId !== nvidia?.rwaId &&
        catalog.assets.some((a) => a.rwaId === t.rwaId && a.assetType === 'stock'),
    );
  if (!gold || !secondGold || !nvidia || !other) return null;
  const positions: PortfolioPosition[] = [gold, secondGold, nvidia, other].map((t, i) => ({
    positionId: ['initial-paxg', 'initial-xaut', 'initial-nvidia', 'initial-equity'][i],
    cryptoId: t.cryptoId,
    rwaId: t.rwaId,
    inputMode: 'quantity',
    quantity: [4000, 3000, 2000, 1000][i] / t.marketPriceUsd!,
    valueUsd: 0,
  }));
  const candidate =
    fresh.find(
      (t) => t.cryptoId === 40215 && t.rwaId === nvidia.rwaId && t.issuerId !== nvidia.issuerId,
    ) ||
    fresh.find(
      (t) =>
        t.rwaId === nvidia.rwaId &&
        t.cryptoId !== nvidia.cryptoId &&
        t.issuerId !== nvidia.issuerId,
    ) ||
    fresh.find((t) => t.rwaId === nvidia.rwaId && t.cryptoId !== nvidia.cryptoId) ||
    nvidia;
  return {
    positions,
    proposedCryptoId: candidate.cryptoId,
    sourcePositionId: positions[2].positionId,
  };
}
