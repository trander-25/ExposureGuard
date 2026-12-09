import { describe, expect, it } from 'vitest';
import { demoCatalog } from '../fixtures/catalog';
import type { PortfolioPosition, RwaToken } from '../../src/lib/exposure/types';
import { analyzePortfolio } from '../../src/lib/exposure/engine';
import { simulateTrade } from '../../src/lib/exposure/simulation';
import { explainInvestment } from '../../src/lib/exposure/insight';
import { valuePositions } from '../../src/lib/exposure/valuation';
import { resolveStarterPortfolio } from '../../src/data/starter';

// Mathematical fixtures only. The XAUt identity is verified in actual release CMC evidence;
// prices used below are deliberately fixed test inputs, never imported into application code.
const xaut: RwaToken = {
  ...demoCatalog.tokens.find((t) => t.cryptoId === 4705)!,
  cryptoId: 5176,
  name: 'Tether Gold',
  symbol: 'XAUt',
  issuerId: '68904e9cabae9b5b9fb358ac',
  issuerName: 'Tether Holdings',
  exposureSupportStatus: 'direct',
};
const bstocksIssuer = '6a2aed5097c45356b1a5f710';
const nvidiaB: RwaToken = {
  ...demoCatalog.tokens.find((t) => t.cryptoId === 36992)!,
  cryptoId: 40215,
  name: 'NVIDIA Tokenized bStocks',
  symbol: 'NVDAB',
  issuerId: bstocksIssuer,
  issuerName: 'bStocks',
};
const circleB: RwaToken = {
  ...nvidiaB,
  cryptoId: 40213,
  rwaId: 115,
  name: 'Circle Internet Group Tokenized bStocks',
  symbol: 'CRCLB',
};
const tokens = [...demoCatalog.tokens, xaut, nvidiaB, circleB];
const catalog = {
  ...demoCatalog,
  tokens,
  assets: [
    ...demoCatalog.assets,
    {
      ...demoCatalog.assets.find((a) => a.rwaId === 3)!,
      rwaId: 115,
      name: 'Circle Internet Group Inc',
      symbol: 'CRCL',
      slug: 'circle',
    },
  ],
};
const positions: PortfolioPosition[] = [
  { positionId: 'gold-a', cryptoId: 4705, rwaId: 1, valueUsd: 4000 },
  { positionId: 'gold-b', cryptoId: 5176, rwaId: 1, valueUsd: 3000 },
  { positionId: 'nvidia', cryptoId: 36992, rwaId: 2, valueUsd: 2000 },
  { positionId: 'other', cryptoId: 40213, rwaId: 115, valueUsd: 1000 },
];
const analyze = (p = positions, ts = tokens) =>
  analyzePortfolio(p, ts, catalog.assets, [], 'reference');
const simulate = (id: number, amount: number, p = positions) =>
  simulateTrade(
    p,
    { mode: 'add', cryptoId: id, amountUsd: amount },
    tokens,
    catalog.assets,
    [],
    'reference',
  );
const weight = (r: ReturnType<typeof analyze>, id: string) =>
  r.underlyingAllocation.find((a) => a.id === id)!.weightPercent;
describe('Release financial acceptance cases', () => {
  it('A: shared gold reference, distinct tokens and issuers; all allocations reconcile', () => {
    const r = analyze();
    expect(r.totalValueUsd).toBe(10000);
    expect(r.tokenAllocation).toHaveLength(4);
    expect(r.uniqueUnderlyingCount).toBe(3);
    expect(weight(r, 'rwa:1')).toBeCloseTo(70);
    expect(weight(r, 'rwa:2')).toBeCloseTo(20);
    expect(weight(r, 'rwa:115')).toBeCloseTo(10);
    expect(r.assetClassAllocation.find((a) => a.id === 'stock')!.weightPercent).toBeCloseTo(30);
    expect(r.assetClassAllocation.find((a) => a.id === 'commodity')!.weightPercent).toBeCloseTo(70);
    expect(r.concentration.knownUnderlyingHhi).toBeCloseTo(0.54);
    expect(r.issuerAllocation.find((a) => a.id === xaut.issuerId)!.valueUsd).toBe(3000);
  });
  it('B: another NVIDIA token increases overlap and lowers largest concentration', () => {
    const r = simulate(40215, 5000);
    expect(r.after.totalValueUsd).toBe(15000);
    expect(weight(r.after, 'rwa:1')).toBeCloseTo(46.6666667);
    expect(weight(r.after, 'rwa:2')).toBeCloseTo(46.6666667);
    expect(weight(r.after, 'rwa:115')).toBeCloseTo(6.6666667);
    expect(r.underlyingChanges.find((a) => a.id === 'rwa:2')!.changePp).toBeCloseTo(26.6666667);
    expect(r.after.assetClassAllocation.find((a) => a.id === 'stock')!.weightPercent).toBeCloseTo(
      53.3333333,
    );
    expect(Math.max(...r.after.underlyingAllocation.map((a) => a.weightPercent))).toBeCloseTo(
      46.6666667,
    );
    expect(r.after.concentration.knownUnderlyingHhi).toBeCloseTo(0.44);
    expect(
      r.issuerChanges.find((a) => a.id === tokens.find((t) => t.cryptoId === 40215)!.issuerId)!
        .afterPercent,
    ).toBeCloseTo(40);
    expect(
      explainInvestment(r, { mode: 'add', cryptoId: 40215, amountUsd: 5000 }, catalog).description,
    ).toContain('decreases');
    expect(
      explainInvestment(r, { mode: 'add', cryptoId: 40215, amountUsd: 5000 }, catalog).description,
    ).toContain('Gold and NVIDIA tie at 46.7%');
  });
  it('does not call merely rounded-equal allocations a tie', () => {
    const r = simulate(40215, 5000.01);
    expect(
      explainInvestment(r, { mode: 'add', cryptoId: 40215, amountUsd: 5000.01 }, catalog)
        .description,
    ).not.toContain('tie at');
  });
  it('C: adding gold raises gold concentration to 80%, a ten percentage-point increase', () => {
    const r = simulate(5176, 5000);
    expect(weight(r.after, 'rwa:1')).toBeCloseTo(80);
    expect(r.underlyingChanges.find((a) => a.id === 'rwa:1')!.changePp).toBeCloseTo(10);
    expect(
      explainInvestment(r, { mode: 'add', cryptoId: 5176, amountUsd: 5000 }, catalog).description,
    ).toContain('increases');
  });
  it('D: zero investment changes no value or exposure and never mutates inputs', () => {
    const original = structuredClone(positions);
    const r = simulate(38093, 0);
    expect(r.after).toEqual(r.before);
    for (const rows of [r.underlyingChanges, r.issuerChanges, r.assetClassChanges])
      expect(rows.every((a) => a.changePp === 0 && a.changeUsd === 0)).toBe(true);
    expect(positions).toEqual(original);
  });
  it('describes tiny nonzero changes honestly in a large portfolio', () => {
    const large = positions.map((p) => ({ ...p, valueUsd: p.rwaId === 1 ? 5e11 : 1 }));
    const trade = { mode: 'add' as const, cryptoId: 40215, amountUsd: 5000 };
    const result = simulate(40215, 5000, large);
    const description = explainInvestment(result, trade, catalog).description;
    expect(description).toContain('NVIDIA exposure increases by less than 0.1 percentage points');
    expect(description).toContain(
      'largest underlying allocation decreases by less than 0.1 percentage points',
    );
    expect(description).not.toContain('stays unchanged');
    expect(
      explainInvestment(simulate(40215, 0, large), { ...trade, amountUsd: 0 }, catalog).title,
    ).toBe('Your portfolio is unchanged.');
  });
  it('E: missing issuer remains Unknown and its full amount stays visible', () => {
    const ts = tokens.map((t) =>
      t.cryptoId === 5176 ? { ...t, issuerId: null, issuerName: null } : t,
    );
    const r = analyze(positions, ts);
    expect(r.issuerAllocation.find((a) => a.id === 'unknown')!.valueUsd).toBe(3000);
    expect(r.issuerAllocation.reduce((sum, a) => sum + a.valueUsd, 0)).toBe(10000);
    expect(r.uniqueIssuerCount).toBe(3);
  });
  it('rejects negative, infinite, invalid and excessive amounts', () => {
    for (const amount of [-1, Infinity, NaN, 1e12 + 1])
      expect(() => simulate(38093, amount)).toThrow();
  });
  it('supports an empty portfolio and repeated simulations without changing saved positions', () => {
    expect(analyze([]).totalValueUsd).toBe(0);
    expect(simulate(38093, 5000, []).after.totalValueUsd).toBe(5000);
    expect(simulate(40215, 5000)).toEqual(simulate(40215, 5000));
    expect(positions[2].valueUsd).toBe(2000);
  });
  it('groups duplicate symbols by canonical ID and rejects conflicting mappings', () => {
    const ts = tokens.map((t) => (t.cryptoId === 5176 ? { ...t, symbol: 'PAXG' } : t));
    expect(analyze(positions, ts).tokenAllocation).toHaveLength(4);
    expect(() => analyze(positions, [...tokens, tokens[0]])).toThrow('Conflicting');
  });
  it('values quantities using individual prices and never replaces missing quotes with zero', () => {
    const now = Date.now();
    const live = {
      ...catalog,
      state: 'live' as const,
      retrievedAt: new Date(now).toISOString(),
      tokens: tokens.map((t) => ({
        ...t,
        sourceTimestamp: new Date(now).toISOString(),
        marketPriceUsd: t.cryptoId === 4705 ? 2000 : null,
      })),
    };
    const p = [{ ...positions[0], inputMode: 'quantity' as const, quantity: 2, valueUsd: 999999 }];
    expect(valuePositions(p, live, now).positions[0].valueUsd).toBe(4000);
    const missing = { ...live, tokens: live.tokens.map((t) => ({ ...t, marketPriceUsd: null })) };
    expect(valuePositions(p, missing, now).positions).toHaveLength(0);
    expect(valuePositions(p, missing, now).unresolved).toHaveLength(1);
  });
  it('initializes quantities once from priced verified identities, not aggregate prices', () => {
    const now = Date.now();
    const live = {
      ...catalog,
      state: 'live' as const,
      retrievedAt: new Date(now).toISOString(),
      tokens: tokens.map((t) => ({
        ...t,
        sourceTimestamp: new Date(now).toISOString(),
        marketPriceUsd: t.rwaId === 1 ? 2000 : 100,
      })),
    };
    const starter = resolveStarterPortfolio(live)!;
    expect(starter.positions).toHaveLength(4);
    expect(starter.positions[3].cryptoId).toBe(40213);
    expect(starter.proposedCryptoId).toBe(40215);
    expect(starter.positions.every((p) => p.inputMode === 'quantity')).toBe(true);
    expect(
      valuePositions(starter.positions, live, now).positions.reduce((s, p) => s + p.valueUsd, 0),
    ).toBeCloseTo(10000);
    const quantities = starter.positions.map((p) => p.quantity);
    const refreshed = {
      ...live,
      tokens: live.tokens.map((t) => ({ ...t, marketPriceUsd: t.marketPriceUsd! * 1.1 })),
    };
    expect(
      valuePositions(starter.positions, refreshed, now).positions.reduce(
        (s, p) => s + p.valueUsd,
        0,
      ),
    ).toBeCloseTo(11000);
    expect(starter.positions.map((p) => p.quantity)).toEqual(quantities);
  });
  it('keeps fund reference grouping separate from optional constituent look-through', () => {
    const r = analyze([{ positionId: 'fund', cryptoId: 38067, rwaId: 86, valueUsd: 5000 }]);
    expect(weight(r, 'rwa:86')).toBe(100);
    expect(r.underlyingAllocation).toHaveLength(1);
    expect(r.warnings.join(' ')).toContain('constituent');
  });
});
