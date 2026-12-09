import { describe, expect, it } from 'vitest';
import { marketFreshness } from '../../src/lib/cmc/freshness';
const now = Date.parse('2026-12-09T12:05:00Z');
const snapshot = (age: number) => ({
  responseTimestamp: new Date(now - age).toISOString(),
  retrievedAt: new Date(now - age).toISOString(),
});
describe('Source freshness labels', () => {
  it('uses the original CMC timestamp instead of the time a response is served', () => {
    expect(marketFreshness(snapshot(30_000), now)).toEqual({
      label: 'Just updated',
      delayed: false,
    });
    expect(marketFreshness(snapshot(90_000), now)).toEqual({ label: '1m ago', delayed: false });
    expect(marketFreshness(snapshot(180_000), now)).toEqual({ label: '3m ago', delayed: true });
  });
  it('does not claim freshness without a source timestamp', () => {
    expect(marketFreshness({ responseTimestamp: null, retrievedAt: null }, now)).toEqual({
      label: 'Awaiting update',
      delayed: true,
    });
  });
});
