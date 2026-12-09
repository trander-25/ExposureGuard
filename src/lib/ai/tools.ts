import { z } from 'zod';
import type { Catalog } from '@/lib/exposure/types';
import type { EvidenceBundle } from './bundle';
const empty = z.object({}).strict();
const snapshot = z.object({ snapshot: z.enum(['before', 'after']) }).strict();
const schemas = {
  get_portfolio_snapshot: snapshot,
  resolve_rwa_token: z.object({ crypto_id: z.number().int().positive() }).strict(),
  get_exposure_breakdown: snapshot
    .extend({ dimension: z.enum(['underlying', 'issuer', 'asset_class']) })
    .strict(),
  simulate_transaction: empty,
  compare_exposure_snapshots: empty,
  get_related_tokens: z.object({ rwa_id: z.number().int().positive() }).strict(),
  get_issuer_details: z.object({ issuer_id: z.string().min(1).max(80) }).strict(),
  get_evidence: z
    .object({ evidence_ids: z.array(z.string().min(1).max(100)).min(1).max(6) })
    .strict(),
};
export const toolDefinitions = Object.entries(schemas).map(([name, schema]) => ({
  type: 'function' as const,
  function: {
    name,
    description: `${name.replaceAll('_', ' ')} for the current request-owned hypothetical scenario only. Read-only; no external network, other sessions, secrets or execution. simulate_transaction replays only the already approved proposal.`,
    parameters: z.toJSONSchema(schema),
  },
}));
export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}
export const toolCallsSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(100),
      type: z.literal('function'),
      function: z.object({ name: z.string().max(80), arguments: z.string().max(2048) }),
    }),
  )
  .max(4);
export function executeAnalystTool(call: ToolCall, bundle: EvidenceBundle, catalog: Catalog) {
  if (!Object.hasOwn(schemas, call.function.name)) throw new Error('TOOL_NOT_ALLOWED');
  const args = (schemas[call.function.name as keyof typeof schemas] as z.ZodType).parse(
    JSON.parse(call.function.arguments),
  ) as Record<string, unknown>;
  const ownedTokens = new Set([
    ...bundle.result.before.tokenAllocation.map((t) => Number(t.id)),
    ...bundle.result.after.tokenAllocation.map((t) => Number(t.id)),
  ]);
  const scoped = catalog.tokens.filter((t) => ownedTokens.has(t.cryptoId));
  const row = (r: { id: string; symbol: string; valueUsd: number; weightPercent: number }) => ({
    id: r.id,
    symbol: r.symbol,
    valueUsd: r.valueUsd,
    weightPercent: r.weightPercent,
  });
  let output: unknown;
  switch (call.function.name) {
    case 'get_portfolio_snapshot': {
      const report = bundle.result[args.snapshot as 'before' | 'after'];
      output = {
        snapshotId: bundle.snapshotId,
        phase: args.snapshot,
        totalValueUsd: report.totalValueUsd,
        tokens: report.tokenAllocation.map(row),
        assetCount: report.uniqueUnderlyingCount,
        issuerCount: report.uniqueIssuerCount,
      };
      break;
    }
    case 'resolve_rwa_token': {
      const token = scoped.find((t) => t.cryptoId === args.crypto_id);
      if (!token) throw new Error('TOOL_SCOPE_REJECTED');
      output = {
        crypto_id: token.cryptoId,
        rwa_id: token.rwaId,
        issuer_id: token.issuerId,
        support: token.exposureSupportStatus,
      };
      break;
    }
    case 'get_exposure_breakdown': {
      const report = bundle.result[args.snapshot as 'before' | 'after'];
      output = {
        snapshotId: bundle.snapshotId,
        phase: args.snapshot,
        dimension: args.dimension,
        allocation: (args.dimension === 'issuer'
          ? report.issuerAllocation
          : args.dimension === 'asset_class'
            ? report.assetClassAllocation
            : report.underlyingAllocation
        )
          .slice(0, 12)
          .map(row),
      };
      break;
    }
    case 'simulate_transaction':
      output = {
        snapshotId: bundle.snapshotId,
        note: 'Replay of the already validated hypothetical proposal. No portfolio mutation.',
        before: bundle.result.before.totalValueUsd,
        after: bundle.result.after.totalValueUsd,
        introducesUnderlying: bundle.result.introducesUnderlying,
        introducesIssuer: bundle.result.introducesIssuer,
      };
      break;
    case 'compare_exposure_snapshots':
      output = bundle.metrics.slice(0, 12);
      break;
    case 'get_related_tokens': {
      if (!scoped.some((t) => t.rwaId === args.rwa_id)) throw new Error('TOOL_SCOPE_REJECTED');
      output = catalog.tokens
        .filter((t) => t.rwaId === args.rwa_id)
        .slice(0, 20)
        .map((t) => ({
          crypto_id: t.cryptoId,
          rwa_id: t.rwaId,
          issuer_id: t.issuerId,
          support: t.exposureSupportStatus,
        }));
      break;
    }
    case 'get_issuer_details': {
      if (!scoped.some((t) => t.issuerId === args.issuer_id))
        throw new Error('TOOL_SCOPE_REJECTED');
      output = {
        issuer_id: args.issuer_id,
        note: 'Provider identity relationships, not a legal or solvency assessment.',
        linkedTokens: scoped
          .filter((t) => t.issuerId === args.issuer_id)
          .map((t) => ({ crypto_id: t.cryptoId, rwa_id: t.rwaId })),
      };
      break;
    }
    case 'get_evidence': {
      const ids = args.evidence_ids as string[];
      if (
        !ids.every((id) =>
          bundle.evidence.some((e) => e.id === id && e.snapshotId === bundle.snapshotId),
        )
      )
        throw new Error('TOOL_SCOPE_REJECTED');
      output = bundle.evidence.filter((e) => ids.includes(e.id));
      break;
    }
  }
  const text = JSON.stringify(output);
  if (text.length > 6000) throw new Error('TOOL_OUTPUT_BUDGET');
  return text;
}
