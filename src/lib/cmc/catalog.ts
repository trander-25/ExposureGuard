import { z } from 'zod';
import type { Catalog } from '@/lib/exposure/types';

export const MAX_CATALOG_AGE_MS = 15 * 60 * 1000;
const id = z.number().int().positive();
const numberOrNull = z.number().finite().nonnegative().nullable();
const realCatalogSchema = z.object({
  state: z.enum(['live', 'cached']),
  endpoint: z.literal('/v5/real-world-assets/quotes/latest'),
  retrievedAt: z.string().datetime(),
  responseTimestamp: z.string().datetime(),
  creditCount: numberOrNull,
  message: z.string().nullable(),
  provenance: z
    .object({
      httpStatus: z.number().int(),
      errorCode: z.number().int(),
      params: z.record(z.string(), z.string()),
      excerpt: z.unknown(),
    })
    .optional(),
  assets: z
    .array(
      z.object({
        rwaId: id,
        name: z.string(),
        symbol: z.string(),
        slug: z.string(),
        assetType: z.string(),
        source: z.string(),
        sourceTimestamp: z.string().nullable(),
      }),
    )
    .min(1),
  tokens: z
    .array(
      z.object({
        cryptoId: id,
        rwaId: id,
        name: z.string(),
        symbol: z.string(),
        issuerId: z.string().nullable(),
        issuerName: z.string().nullable(),
        marketPriceUsd: numberOrNull,
        marketCap: numberOrNull,
        volume24h: numberOrNull,
        sourceTimestamp: z.string().nullable(),
        dataQuality: z.array(z.string()),
        exposureSupportStatus: z.enum(['direct', 'etf', 'unsupported']),
        supportReason: z.string(),
      }),
    )
    .min(1),
});

export function requireRealCatalog(input: unknown, now = Date.now()): Catalog {
  const result = realCatalogSchema.safeParse(input);
  if (!result.success) throw new Error('CMC_PROVENANCE_INVALID');
  const catalog = result.data;
  for (const timestamp of [catalog.retrievedAt, catalog.responseTimestamp]) {
    const age = now - Date.parse(timestamp);
    if (age > MAX_CATALOG_AGE_MS || age < -120000) throw new Error('CMC_CATALOG_EXPIRED');
  }
  const assets = new Set(catalog.assets.map((a) => a.rwaId));
  const tokens = new Set(catalog.tokens.map((t) => t.cryptoId));
  if (
    assets.size !== catalog.assets.length ||
    tokens.size !== catalog.tokens.length ||
    catalog.tokens.some((t) => !assets.has(t.rwaId))
  )
    throw new Error('CMC_IDENTITY_INVALID');
  return catalog;
}

// No identity rows or prices are preloaded while the real upstream request is unavailable.
export const unavailableCatalog: Catalog = {
  state: 'unavailable',
  assets: [],
  tokens: [],
  retrievedAt: null,
  responseTimestamp: null,
  creditCount: null,
  endpoint: '/v5/real-world-assets/quotes/latest',
  message: null,
};
