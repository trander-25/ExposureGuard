import { z } from 'zod';
import { portfolioSchema, valueSchema } from '@/lib/exposure/validation';
export const objectives = [
  'trade-offs',
  'underlying-overlap',
  'issuer-dependence',
  'token-versus-asset',
  'missing-data',
] as const;
export const analystRequestSchema = z
  .object({
    positions: portfolioSchema.refine(
      (rows) => rows.length > 0 && rows.length <= 100,
      'AI reports support one to one hundred positions.',
    ),
    trade: z
      .object({
        mode: z.enum(['add', 'replace']),
        cryptoId: z.number().int().positive(),
        amountUsd: valueSchema.refine((v) => v > 0),
        sourcePositionId: z.string().max(100).optional(),
      })
      .strict(),
    objective: z.enum(objectives).default('trade-offs'),
    exposureMode: z.enum(['reference', 'look-through']).default('reference'),
    marketTimestamp: z.string().datetime({ offset: true }).optional(),
    consent: z.literal(true),
    investigate: z.boolean().default(false),
  })
  .strict();
export const dimensions = ['portfolio', 'underlying', 'issuer', 'asset_class', 'coverage'] as const;
export type Dimension = (typeof dimensions)[number];
export interface Metric {
  id: string;
  dimension: Dimension;
  label: string;
  unit: 'usd' | 'percent' | 'count' | 'hhi' | 'boolean';
  before: number;
  after: number;
  change: number;
  evidenceIds: string[];
}
export interface Evidence {
  id: string;
  snapshotId: string;
  provider: string;
  endpoint: string | null;
  params: Record<string, string>;
  httpStatus: number | null;
  responseTimestamp: string | null;
  retrievedAt: string | null;
  cacheState: string;
  formula?: string;
  fields: Record<string, unknown>;
}
const statement = z
  .object({
    description: z.string().min(5).max(650),
    metric_ids: z.array(z.string().max(100)).min(1).max(4),
    evidence_ids: z.array(z.string().max(100)).min(1).max(6),
  })
  .strict();
const finding = statement
  .extend({ type: z.enum(dimensions), title: z.string().min(3).max(110) })
  .strict();
export const aiReportSchema = z
  .object({
    summary: statement,
    findings: z.array(finding).min(1).max(6),
    trade_offs: z.array(finding).max(4),
    unknowns: z.array(finding).max(4),
    research_questions: z.array(z.string().min(5).max(240)).max(4),
    limitations: z.array(z.string().min(5).max(260)).min(1).max(5),
  })
  .strict();
export type AiReport = z.infer<typeof aiReportSchema>;
export type Finding = z.infer<typeof finding>;
