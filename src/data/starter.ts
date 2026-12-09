import type { Catalog, PortfolioPosition } from '@/lib/exposure/types';
import { aiExamplePositions } from './examples';

/** Only input amounts are preset; identities and available alternatives come from real CMC data. */
export function resolveStarterPortfolio(catalog: Catalog) {
  if (!['live', 'cached'].includes(catalog.state)) return null;
  const verified = catalog.tokens.filter(
    (token) =>
      token.exposureSupportStatus === 'direct' &&
      token.issuerId &&
      catalog.assets.some((asset) => asset.rwaId === token.rwaId),
  );
  if (!verified.length) return null;
  const used = new Set<number>();
  const requested = new Set(aiExamplePositions.map((position) => position.rwaId));
  const positions: PortfolioPosition[] = aiExamplePositions.map((input) => {
    const token =
      verified.find((t) => t.cryptoId === input.cryptoId && t.rwaId === input.rwaId) ||
      verified.find((t) => t.rwaId === input.rwaId) ||
      verified.find((t) => !used.has(t.rwaId) && !requested.has(t.rwaId)) ||
      verified.find((t) => !used.has(t.rwaId)) ||
      verified[0];
    used.add(token.rwaId);
    return { ...input, cryptoId: token.cryptoId, rwaId: token.rwaId, inputMode: 'usd' };
  });
  const pairs = positions.flatMap((position) => {
    const source = verified.find((t) => t.cryptoId === position.cryptoId)!;
    return verified
      .filter((t) => t.rwaId === source.rwaId && t.cryptoId !== source.cryptoId)
      .map((token) => ({ token, source, position }));
  });
  const proposal =
    pairs.find(
      (pair) => pair.token.cryptoId === 38093 && pair.token.issuerId !== pair.source.issuerId,
    ) ||
    pairs.find((pair) => pair.token.issuerId !== pair.source.issuerId) ||
    pairs[0];
  return {
    positions,
    proposedCryptoId: proposal?.token.cryptoId || positions[0].cryptoId,
    sourcePositionId: proposal?.position.positionId || positions[0].positionId,
  };
}
