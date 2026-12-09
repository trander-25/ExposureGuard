import type { Catalog, PortfolioPosition } from './types';
import { portfolioSchema, valueSchema } from './validation';

export function valuePositions(input: PortfolioPosition[], catalog: Catalog, now = Date.now()) {
  const positions = portfolioSchema.parse(input);
  const valued: PortfolioPosition[] = [];
  const unresolved: { position: PortfolioPosition; reason: string }[] = [];
  for (const p of positions) {
    if (p.inputMode !== 'quantity') {
      valued.push(p);
      continue;
    }
    const token = catalog.tokens.find((t) => t.cryptoId === p.cryptoId && t.rwaId === p.rwaId);
    const timestamp = token?.sourceTimestamp ? Date.parse(token.sourceTimestamp) : NaN;
    const retrieval = catalog.retrievedAt ? Date.parse(catalog.retrievedAt) : NaN;
    const fresh = (time: number) =>
      Number.isFinite(time) && now - time <= 900000 && time - now <= 120000;
    if (
      !token ||
      token.marketPriceUsd === null ||
      token.marketPriceUsd <= 0 ||
      !fresh(timestamp) ||
      !fresh(retrieval) ||
      !['live', 'cached'].includes(catalog.state)
    ) {
      unresolved.push({
        position: p,
        reason:
          'A valid token-specific quote updated and retrieved within fifteen minutes is required. This quantity is excluded from known USD totals; no aggregate quote or stored value is substituted.',
      });
      continue;
    }
    const valueUsd = token.marketPriceUsd * p.quantity!;
    if (!valueSchema.safeParse(valueUsd).success) {
      unresolved.push({
        position: p,
        reason: 'Quantity valuation exceeds the supported USD bounds.',
      });
      continue;
    }
    valued.push({ ...p, valueUsd });
  }
  return { positions: valued, unresolved };
}
