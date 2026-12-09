import { describe, expect, it } from 'vitest';
import { executeAnalystTool, toolCallsSchema, type ToolCall } from '@/lib/ai/tools';
import { buildEvidenceBundle } from '@/lib/ai/bundle';
import { demoCatalog, aiExamplePositions } from '../fixtures/catalog';
const bundle = () =>
  buildEvidenceBundle(
    aiExamplePositions,
    { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
    demoCatalog,
  );
const call = (name: string, args = {}): ToolCall => ({
  id: 'test-call',
  type: 'function',
  function: { name, arguments: JSON.stringify(args) },
});
describe('Read-only request-owned tool boundary', () => {
  it('resolves a proposed token by stable identity', () => {
    const response = JSON.parse(
      executeAnalystTool(call('resolve_rwa_token', { crypto_id: 38093 }), bundle(), demoCatalog),
    );
    expect(response).toMatchObject({
      crypto_id: 38093,
      rwa_id: 2,
      issuer_id: '688ca4ccabae9b5b9fb3167a',
    });
  });
  it('compares only the owned before/after snapshot', () => {
    const b = bundle();
    const response = JSON.parse(
      executeAnalystTool(call('get_portfolio_snapshot', { snapshot: 'after' }), b, demoCatalog),
    );
    expect(response.snapshotId).toBe(b.snapshotId);
    expect(response.totalValueUsd).toBe(12000);
  });
  it('looks up related wrappers without treating them as held positions', () => {
    const related = JSON.parse(
      executeAnalystTool(call('get_related_tokens', { rwa_id: 2 }), bundle(), demoCatalog),
    );
    expect(related.map((r: { crypto_id: number }) => r.crypto_id)).toContain(38093);
  });
  it('replays the approved proposal without mutating positions', () => {
    const b = bundle();
    const before = JSON.stringify(b.result.positions);
    const replay = JSON.parse(executeAnalystTool(call('simulate_transaction'), b, demoCatalog));
    expect(replay.after).toBe(12000);
    expect(JSON.stringify(b.result.positions)).toBe(before);
  });
  it.each(['exec', 'fetch_url', '__proto__', 'send_transaction'])(
    'rejects unauthorized tool %s',
    (name) => {
      expect(() => executeAnalystTool(call(name), bundle(), demoCatalog)).toThrow(
        'TOOL_NOT_ALLOWED',
      );
    },
  );
  it('rejects injected URLs and extra simulation arguments', () => {
    expect(() =>
      executeAnalystTool(
        call('simulate_transaction', { url: 'https://evil.example' }),
        bundle(),
        demoCatalog,
      ),
    ).toThrow();
  });
  it('does not resolve an unowned token or issuer', () => {
    expect(() =>
      executeAnalystTool(call('resolve_rwa_token', { crypto_id: 38037 }), bundle(), demoCatalog),
    ).toThrow('SCOPE');
    expect(() =>
      executeAnalystTool(
        call('get_issuer_details', { issuer_id: 'another-session' }),
        bundle(),
        demoCatalog,
      ),
    ).toThrow('SCOPE');
  });
  it('does not return evidence from another snapshot', () => {
    const b = bundle();
    b.evidence[0].snapshotId = 'other';
    expect(() =>
      executeAnalystTool(
        call('get_evidence', { evidence_ids: [b.evidence[0].id] }),
        b,
        demoCatalog,
      ),
    ).toThrow('SCOPE');
  });
  it('caps a model tool plan at four calls', () => {
    expect(
      toolCallsSchema.safeParse(
        Array.from({ length: 5 }, () => call('get_portfolio_snapshot', { snapshot: 'before' })),
      ).success,
    ).toBe(false);
  });
});
