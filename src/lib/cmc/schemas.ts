import { z } from 'zod';
const numeric = z
  .number()
  .finite()
  .nonnegative()
  .nullable()
  .optional()
  .transform((v) => v ?? null);
const nullableText = z
  .string()
  .nullable()
  .optional()
  .transform((v) => v ?? null);
export const statusSchema = z.object({
  timestamp: z.string().datetime({ offset: true }),
  error_code: z.union([z.number(), z.string().regex(/^\d+$/)]).transform(Number),
  error_message: z.string().nullish(),
  credit_count: numeric,
});
export const assetSchema = z.object({
  rwa_id: z.number().int().positive(),
  name: z.string().min(1),
  symbol: z.string().min(1),
  slug: z.string(),
  asset_type: z
    .string()
    .nullish()
    .transform((v) => v || 'unknown'),
  last_updated: z
    .string()
    .datetime({ offset: true })
    .nullish()
    .transform((v) => v ?? null),
});
export const tokenSchema = z.object({
  crypto_id: z.number().int().positive(),
  symbol: nullableText,
  name: nullableText,
  price: numeric,
  issuer_id: nullableText,
  issuer_name: nullableText,
  market_cap: numeric,
  volume_24h: numeric,
});
export const quotesSchema = z.object({
  status: statusSchema,
  data: z.object({
    rwa_assets: z
      .array(
        assetSchema.extend({
          tokens: z
            .array(tokenSchema)
            .nullable()
            .optional()
            .transform((t) => t ?? []),
        }),
      )
      .max(250),
  }),
});
export const mapSchema = z.object({
  status: statusSchema,
  data: z.object({
    rwa_assets: z.array(assetSchema.extend({ has_tokens: z.boolean().optional() })).max(250),
  }),
});
export type QuotesResponse = z.infer<typeof quotesSchema>;
