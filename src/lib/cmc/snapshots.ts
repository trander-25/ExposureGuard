import { requireRealCatalog, MAX_CATALOG_AGE_MS } from './catalog';
import { QUOTE_REFRESH_MS } from './freshness';
import type { Catalog } from '@/lib/exposure/types';

/** Only server-retrieved catalogs enter this bounded store. Never accept client prices. */
export class CatalogSnapshots {
  private values = new Map<string, Catalog>();
  constructor(private now: () => number = Date.now) {}
  remember(catalog: Catalog) {
    const valid = requireRealCatalog(catalog, this.now());
    this.values.set(valid.responseTimestamp!, valid);
    for (const [timestamp, value] of this.values) {
      try {
        requireRealCatalog(value, this.now());
      } catch {
        this.values.delete(timestamp);
      }
    }
    const capacity = Math.ceil(MAX_CATALOG_AGE_MS / QUOTE_REFRESH_MS) + 1;
    while (this.values.size > capacity) this.values.delete(this.values.keys().next().value!);
  }
  get(timestamp: string) {
    const value = this.values.get(timestamp);
    if (!value) return null;
    try {
      return requireRealCatalog({ ...value, state: 'cached' }, this.now());
    } catch {
      this.values.delete(timestamp);
      return null;
    }
  }
}
