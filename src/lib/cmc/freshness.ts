import type { Catalog } from '../exposure/types';

// CMC publishes RWA Quotes Latest on a 60-second cadence.
export const QUOTE_REFRESH_MS = 60_000;
export const CMC_HOURLY_OPERATIONS = 64;

export function marketFreshness(
  catalog: Pick<Catalog, 'responseTimestamp' | 'retrievedAt'>,
  now: number,
) {
  const timestamp = catalog.responseTimestamp || catalog.retrievedAt;
  const age = timestamp ? Math.max(0, now - Date.parse(timestamp)) : NaN;
  const minutes = Math.floor(age / 60_000);
  return {
    label: !Number.isFinite(age)
      ? 'Awaiting update'
      : minutes === 0
        ? 'Just updated'
        : `${minutes}m ago`,
    delayed: !Number.isFinite(age) || age > QUOTE_REFRESH_MS * 2,
  };
}
