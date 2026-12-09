import { describe, it, expect } from 'vitest';
import { CatalogSnapshots } from '../../src/lib/cmc/snapshots';
import { demoCatalog } from '../fixtures/catalog';
const initial = Date.parse('2026-12-09T12:00:00.000Z');
function catalog(time: number) {
  return {
    ...demoCatalog,
    state: 'live' as const,
    retrievedAt: new Date(time).toISOString(),
    responseTimestamp: new Date(time).toISOString(),
  };
}
describe('Bounded genuine-catalog snapshot binding', () => {
  it('retains the exact earlier price snapshot when a new quote batch arrives', () => {
    let now = initial;
    const snapshots = new CatalogSnapshots(() => now);
    const first = catalog(now);
    snapshots.remember(first);
    now += 300000;
    const next = {
      ...catalog(now),
      tokens: first.tokens.map((t) => ({ ...t, marketPriceUsd: 100 })),
    };
    snapshots.remember(next);
    expect(snapshots.get(first.responseTimestamp)!.tokens[0].marketPriceUsd).toBeNull();
    expect(snapshots.get(next.responseTimestamp)!.tokens[0].marketPriceUsd).toBe(100);
  });
  it('rejects expired, unknown and unverified catalogs', () => {
    let now = initial;
    const snapshots = new CatalogSnapshots(() => now);
    snapshots.remember(catalog(now));
    now += 900001;
    expect(snapshots.get(new Date(initial).toISOString())).toBeNull();
    expect(snapshots.get('unknown')).toBeNull();
    expect(() => snapshots.remember(demoCatalog)).toThrow();
  });
  it('keeps at most four valid snapshots', () => {
    let now = initial;
    const snapshots = new CatalogSnapshots(() => now);
    for (let i = 0; i < 5; i++) {
      now = initial + i * 1000;
      snapshots.remember(catalog(now));
    }
    expect(snapshots.get(new Date(initial).toISOString())).toBeNull();
    expect(snapshots.get(new Date(now).toISOString())).not.toBeNull();
  });
});
