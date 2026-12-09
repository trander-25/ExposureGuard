import { describe, expect, it } from 'vitest';
import { analyzePortfolio } from '@/lib/exposure/engine';
import { simulateTrade } from '@/lib/exposure/simulation';
import { demoCatalog, examplePositions } from '@/data/demo/catalog';
import { compositions, spySnapshot } from '@/lib/etf/registry';
import type { ETFComposition, PortfolioPosition, RwaToken } from '@/lib/exposure/types';
const { tokens, assets } = demoCatalog;
const position = (
  cryptoId = 36992,
  valueUsd = 1000,
  rwaId = 2,
  positionId = 'one',
): PortfolioPosition => ({ positionId, cryptoId, rwaId, valueUsd });
const analyze = (p: PortfolioPosition[], t = tokens, e = compositions) =>
  analyzePortfolio(p, t, assets, e);
const total = (rows: { valueUsd: number }[]) => rows.reduce((a, r) => a + r.valueUsd, 0);
const nvidia = (report: ReturnType<typeof analyze>) =>
  report.underlyingAllocation.find((r) => r.id === 'rwa:2')!;
const trade = (
  mode: 'add' | 'replace',
  amountUsd = 2000,
  cryptoId = 38093,
  sourcePositionId = 'example-nvidia',
) =>
  simulateTrade(
    examplePositions,
    { mode, amountUsd, cryptoId, sourcePositionId },
    tokens,
    assets,
    compositions,
  );

describe('Exposure accounting', () => {
  it('values a single token', () => {
    const r = analyze([position()]);
    expect(r.totalValueUsd).toBe(1000);
    expect(nvidia(r).weightPercent).toBe(100);
  });
  it('groups duplicate underlying exposure by stable RWA ID', () => {
    const r = analyze([position(), position(38093, 2000, 2, 'two')]);
    expect(nvidia(r).valueUsd).toBe(3000);
    expect(r.duplicateExposureGroups).toHaveLength(1);
  });
  it('keeps different issuers of one asset separate', () => {
    const r = analyze([position(), position(38093, 1000, 2, 'two')]);
    expect(r.issuerAllocation).toHaveLength(2);
    expect(r.issuerAllocation.every((x) => x.weightPercent === 50)).toBe(true);
  });
  it('groups different assets from the same issuer by issuer ID', () => {
    const r = analyze([position(), position(36994, 2000, 3, 'two')]);
    expect(r.issuerAllocation).toHaveLength(1);
    expect(r.issuerAllocation[0].valueUsd).toBe(3000);
  });
  it('looks through SPY using the dated fund weights', () => {
    const r = analyze([position(38067, 4000, 86)]);
    expect(nvidia(r).indirectUsd).toBeCloseTo(202.8, 8);
    expect(nvidia(r).directUsd).toBe(0);
  });
  it('combines direct and indirect overlap', () => {
    const r = analyze(examplePositions);
    expect(nvidia(r).valueUsd).toBeCloseTo(4202.8);
    expect(nvidia(r).contributions).toHaveLength(2);
  });
  it('preserves the partial ETF residual', () => {
    const r = analyze([position(38067, 4000, 86)]);
    expect(r.underlyingAllocation.find((x) => x.id === 'residual:86')!.valueUsd).toBeCloseTo(
      2568.4,
    );
    expect(total(r.underlyingAllocation)).toBeCloseTo(4000);
  });
  it('also keeps unmapped disclosed securities unresolved', () => {
    const r = analyze([position(38067, 4000, 86)]);
    expect(r.unresolvedExposureUsd).toBeCloseTo(2723.6);
    expect(r.dataCoveragePercent).toBeCloseTo(31.91);
  });
  it('does not merge Alphabet share classes', () => {
    const r = analyze([position(38067, 4000, 86)]);
    expect(r.underlyingAllocation.some((x) => x.id === 'rwa:4')).toBe(true);
    expect(r.underlyingAllocation.some((x) => x.id === 'unmapped:spy:GOOG' && x.unresolved)).toBe(
      true,
    );
  });
  it('keeps unknown ETF composition unresolved', () => {
    const r = analyze([position(38067, 4000, 86)], tokens, []);
    expect(r.unresolvedExposureUsd).toBe(4000);
    expect(r.dataCoveragePercent).toBe(0);
  });
  it('uses an explicit unknown issuer bucket', () => {
    const t = tokens.map((t) => ({ ...t, issuerId: null, issuerName: null }));
    expect(analyze([position()], t).issuerAllocation[0].name).toBe('Unknown issuer');
  });
  it('handles an empty portfolio without non-finite weights', () => {
    const r = analyze([]);
    expect(r.totalValueUsd).toBe(0);
    expect(r.dataCoveragePercent).toBe(0);
    expect(r.underlyingAllocation).toEqual([]);
  });
  it('handles zero valued positions', () => {
    expect(analyze([position(36992, 0)]).underlyingAllocation).toEqual([]);
  });
  it.each([-1, NaN, Infinity, -Infinity])('rejects invalid USD value %s', (value) => {
    expect(() => analyze([position(36992, value)])).toThrow();
  });
  it('rejects duplicate position identifiers', () => {
    expect(() => analyze([position(), position()])).toThrow();
  });
  it('leaves unsupported payoff structures unresolved', () => {
    const unsupported: RwaToken[] = tokens.map((t) => ({
      ...t,
      exposureSupportStatus: 'unsupported',
    }));
    const r = analyze([position()], unsupported);
    expect(r.unresolvedExposureUsd).toBe(1000);
    expect(r.underlyingAllocation[0].name).toContain('Unsupported');
  });
  it('does not group duplicate ticker names with different IDs', () => {
    const t = tokens.map((t) => ({ ...t, symbol: 'SAME' }));
    const r = analyze([position(), position(36994, 500, 3, 'two')], t);
    expect(r.underlyingAllocation).toHaveLength(2);
    expect(r.tokenAllocation).toHaveLength(2);
  });
  it('retains an unknown asset mapping at full value', () => {
    const r = analyze([position(999999, 700, 99)]);
    expect(r.unresolvedExposureUsd).toBe(700);
    expect(total(r.issuerAllocation)).toBe(700);
  });
  it('does not trust a mismatched persisted RWA ID', () => {
    expect(analyze([position(36992, 1000, 1)]).unresolvedExposureUsd).toBe(1000);
  });
  it('rejects overweight ETF compositions', () => {
    const bad: ETFComposition = {
      ...compositions[0],
      holdings: compositions[0].holdings.map((h) => ({ ...h, weight: 0.2 })),
    };
    expect(() => analyze([position(38067, 1000, 86)], tokens, [bad])).toThrow();
  });
  it('rejects negative or non-finite ETF weights', () => {
    for (const weight of [-0.1, NaN]) {
      const bad = { ...compositions[0], holdings: [{ ...compositions[0].holdings[0], weight }] };
      expect(() => analyze([position(38067, 1000, 86)], tokens, [bad])).toThrow();
    }
  });
  it('checks the snapshot totals', () => {
    expect(spySnapshot.holdings.reduce((s, h) => s + h.weight, 0)).toBeCloseTo(
      spySnapshot.disclosedWeight,
      12,
    );
    expect(spySnapshot.disclosedWeight + spySnapshot.unresolvedWeight).toBe(1);
  });
  it('conserves USD in every allocation dimension', () => {
    for (let i = 1; i <= 50; i++) {
      const p = examplePositions.map((p, j) => ({ ...p, valueUsd: i * (j + 1) * 137.29 }));
      const r = analyze(p);
      for (const rows of [r.tokenAllocation, r.issuerAllocation, r.underlyingAllocation])
        expect(total(rows)).toBeCloseTo(r.totalValueUsd, 6);
    }
  });
});
describe('Pre-trade scenarios', () => {
  it('matches the mandatory purchase using the newer official snapshot', () => {
    const r = trade('add');
    expect(r.before.totalValueUsd).toBe(10000);
    expect(r.after.totalValueUsd).toBe(12000);
    expect(nvidia(r.before).weightPercent).toBeCloseTo(42.028, 8);
    expect(nvidia(r.after).valueUsd).toBeCloseTo(6202.8, 8);
    expect(nvidia(r.after).weightPercent).toBeCloseTo(51.69, 8);
    expect(r.underlyingChanges.find((x) => x.id === 'rwa:2')!.changePp).toBeCloseTo(9.662, 8);
    expect(r.issuerChanges.find((x) => x.name === 'Ondo Assets')).toMatchObject({
      beforePercent: 40,
      afterPercent: 50,
    });
    expect(r.introducesUnderlying).toBe(false);
    expect(r.introducesIssuer).toBe(false);
  });
  it('matches the mandatory replacement, preserving NVIDIA exposure', () => {
    const r = trade('replace');
    expect(r.after.totalValueUsd).toBe(10000);
    expect(nvidia(r.after).valueUsd).toBeCloseTo(4202.8);
    expect(r.issuerChanges.find((x) => x.name === 'Ondo Assets')).toMatchObject({
      beforePercent: 40,
      afterPercent: 60,
    });
    expect(r.explanation).toContain('Same underlying exposure');
  });
  it('supports partial replacement without double counting', () => {
    const r = trade('replace', 1000);
    expect(r.positions.find((p) => p.cryptoId === 36992)!.valueUsd).toBe(3000);
    expect(r.positions.find((p) => p.cryptoId === 38093)!.valueUsd).toBe(1000);
    expect(r.after.totalValueUsd).toBe(10000);
  });
  it('supports full replacement and removes the emptied source', () => {
    const r = trade('replace', 4000);
    expect(r.positions.some((p) => p.cryptoId === 36992)).toBe(false);
    expect(r.after.totalValueUsd).toBe(10000);
  });
  it('same-token replacement leaves all allocations unchanged', () => {
    const r = trade('replace', 2000, 36992);
    expect(
      r.underlyingChanges.every((c) => Math.abs(c.changeUsd) < 1e-8 && Math.abs(c.changePp) < 1e-8),
    ).toBe(true);
    expect(r.issuerChanges.every((c) => Math.abs(c.changePp) < 1e-8)).toBe(true);
    expect(r.explanation).toContain('issuer allocation unchanged');
  });
  it('rejects replacement greater than source position', () => {
    expect(() => trade('replace', 4001)).toThrow('exceeds');
  });
  it('rejects a missing source position', () => {
    expect(() => trade('replace', 100, 38093, 'missing')).toThrow('Select the position');
  });
  it('rejects unknown target tokens', () => {
    expect(() => trade('add', 100, 99999)).toThrow();
  });
  it('rejects zero, negative and infinite trade amounts', () => {
    for (const n of [0, -1, Infinity, NaN]) expect(() => trade('add', n)).toThrow();
  });
  it('adds to an existing destination instead of counting it twice', () => {
    const r = trade('add', 500, 4705);
    expect(r.positions.filter((p) => p.cryptoId === 4705)).toHaveLength(1);
    expect(r.after.totalValueUsd).toBe(10500);
  });
  it('identifies a new underlying with an existing issuer', () => {
    const r = simulateTrade(
      [position(38093)],
      { mode: 'add', amountUsd: 500, cryptoId: 38037 },
      tokens,
      assets,
      compositions,
    );
    expect(r.introducesUnderlying).toBe(true);
    expect(r.introducesIssuer).toBe(false);
  });
  it('recognizes that Apple already exists indirectly through SPY', () => {
    const r = trade('add', 500, 38037);
    expect(r.introducesUnderlying).toBe(false);
  });
  it('recalculates direct/ETF overlap when replacing ETF capital', () => {
    const r = trade('replace', 1000, 38093, 'example-spy');
    expect(nvidia(r.after).valueUsd).toBeCloseTo(5000 + 3000 * 0.0507);
    expect(total(r.after.underlyingAllocation)).toBeCloseTo(10000);
  });
  it('adds capital to an empty portfolio with finite weights', () => {
    const r = simulateTrade(
      [],
      { mode: 'add', amountUsd: 1000, cryptoId: 36992 },
      tokens,
      assets,
      compositions,
    );
    expect(r.after.totalValueUsd).toBe(1000);
    expect(nvidia(r.after).weightPercent).toBe(100);
  });
});
