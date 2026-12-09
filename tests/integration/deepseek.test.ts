import { afterEach, describe, expect, it, vi } from 'vitest';
import { deepseekCompletion, DeepSeekError } from '@/lib/ai/client';
import { generateAnalysis } from '@/lib/ai/analyst';
import { AnalystStore } from '@/lib/ai/store';
import { buildEvidenceBundle } from '@/lib/ai/bundle';
import { demoCatalog, aiExamplePositions } from '../fixtures/catalog';
import { validReport } from '../fixtures/ai-report';
const bundle = () =>
  buildEvidenceBundle(
    aiExamplePositions,
    { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
    demoCatalog,
  );
const completion = (content: string) => ({
  content,
  returnedModel: 'deepseek-flash',
  usage: { promptTokens: 100, completionTokens: 50, totalTokens: 150 },
  finishReason: 'stop',
});
afterEach(() => vi.unstubAllEnvs());
describe('DeepSeek transport and bounded fallback', () => {
  it('uses only Flash with disabled thinking and JSON output', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          model: 'deepseek-flash',
          choices: [
            {
              finish_reason: 'stop',
              message: {
                content: '{}',
                reasoning_content: 'private reasoning must never escape',
              },
            },
          ],
          usage: { total_tokens: 4 },
        }),
      ),
    );
    const result = await deepseekCompletion([{ role: 'user', content: '{}' }], {
      key: 'test-secret',
      fetcher,
    });
    const init = fetcher.mock.calls[0][1];
    const body = JSON.parse(init.body);
    expect(body.model).toBe('deepseek-flash');
    expect(body.thinking.type).toBe('disabled');
    expect(body.response_format.type).toBe('json_object');
    expect(body.max_tokens).toBe(1800);
    expect(JSON.stringify(result)).not.toContain('private reasoning');
    expect(JSON.stringify(result)).not.toContain('test-secret');
  });
  it('does not retry authentication failures', async () => {
    const execute = vi.fn().mockRejectedValue(new DeepSeekError('AI_HTTP_401'));
    const result = await generateAnalysis(bundle(), 'trade-offs', { completion: execute });
    expect(result.state).toBe('unavailable');
    expect(result.report).toBeNull();
    expect(execute).toHaveBeenCalledTimes(1);
  });
  it.each(['', ' ', '{bad json', '{}'])('bounds malformed/empty JSON repair: %s', async (text) => {
    const execute = vi.fn().mockResolvedValue(completion(text));
    const result = await generateAnalysis(bundle(), 'trade-offs', {
      completion: execute,
      sleep: async () => {},
    });
    expect(execute).toHaveBeenCalledTimes(2);
    expect(result.state).toBe('unavailable');
    expect(result.report).toBeNull();
  });
  it('rejects fabricated evidence and repairs only within the same bounded context', async () => {
    const invalid = validReport();
    invalid.summary.evidence_ids = ['invented'];
    const execute = vi
      .fn()
      .mockResolvedValueOnce(completion(JSON.stringify(invalid)))
      .mockResolvedValueOnce(completion(JSON.stringify(validReport())));
    const result = await generateAnalysis(bundle(), 'trade-offs', {
      completion: execute,
      sleep: async () => {},
    });
    expect(result.state).toBe('generated');
    expect(execute).toHaveBeenCalledTimes(2);
    expect(execute.mock.calls[1][0][1].content).toContain('AI_UNRELATED_OR_FOREIGN_EVIDENCE');
  });
  it('returns deterministic data when DeepSeek is unavailable', async () => {
    const b = bundle();
    const execute = vi.fn().mockRejectedValue(new DeepSeekError('AI_HTTP_503', true));
    const r = await generateAnalysis(b, 'trade-offs', {
      completion: execute,
      sleep: async () => {},
    });
    expect(r.state).toBe('unavailable');
    expect(b.result.after.totalValueUsd).toBe(12000);
    expect(execute).toHaveBeenCalledTimes(2);
  });
  it('sanitizes HTTP errors and never returns raw provider text', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response('test-secret upstream detail', { status: 403 }));
    await expect(deepseekCompletion([], { key: 'test-secret', fetcher })).rejects.toThrow(
      'AI_HTTP_403',
    );
  });
  it('times out a real aborted request', async () => {
    const fetcher = vi.fn(
      (_: unknown, init?: RequestInit) =>
        new Promise<Response>((_, reject) =>
          init!.signal!.addEventListener('abort', () =>
            reject(new DOMException('private timeout', 'TimeoutError')),
          ),
        ),
    );
    await expect(
      deepseekCompletion([], { key: 'test', fetcher: fetcher as typeof fetch, timeoutMs: 5 }),
    ).rejects.toThrow('AI_TIMEOUT');
  });
  it('rejects another host or model before sending credentials', async () => {
    vi.stubEnv('DEEPSEEK_MODEL', 'other-model');
    await expect(deepseekCompletion([], { key: 'test' })).rejects.toThrow('AI_MODEL_NOT_ALLOWED');
    vi.stubEnv('DEEPSEEK_MODEL', 'deepseek-flash');
    vi.stubEnv('DEEPSEEK_BASE_URL', 'https://example.com');
    await expect(deepseekCompletion([], { key: 'test' })).rejects.toThrow('AI_INVALID_BASE_URL');
  });
});
describe('Private report cache and quotas', () => {
  it('deduplicates identical work in one session', async () => {
    const store = new AnalystStore();
    const run = vi.fn(async () => ({
      state: 'generated' as const,
      report: validReport(),
      reason: null,
      execution: [],
      usage: { promptTokens: 1, completionTokens: 1, totalTokens: 2 },
      returnedModel: 'deepseek-flash',
    }));
    const [a, b] = await Promise.all([
      store.run('s1', 'ip1', 'snap1', 'trade-offs', run),
      store.run('s1', 'ip1', 'snap1', 'trade-offs', run),
    ]);
    expect(run).toHaveBeenCalledTimes(1);
    expect(a.cached).toBe(false);
    expect(b.cached).toBe(true);
  });
  it('does not leak a cached report to another session or snapshot', async () => {
    const store = new AnalystStore();
    const run = vi.fn(async () => ({
      state: 'generated' as const,
      report: validReport(),
      reason: null,
      execution: [],
      usage: { promptTokens: 1, completionTokens: 1, totalTokens: 2 },
      returnedModel: 'deepseek-flash',
    }));
    await store.run('a', 'ip', 'snap', 'trade-offs', run);
    expect((await store.run('a', 'ip', 'snap', 'trade-offs', run)).cached).toBe(true);
    await store.run('b', 'ip', 'snap', 'trade-offs', run);
    await store.run('a', 'ip', 'other-snap', 'trade-offs', run);
    expect(run).toHaveBeenCalledTimes(3);
  });
  it('caps expensive calls per session including unsuccessful generations', async () => {
    const store = new AnalystStore();
    const run = async () => ({
      state: 'unavailable' as const,
      report: null,
      reason: 'test',
      execution: [],
      usage: null,
      returnedModel: null,
    });
    for (let n = 0; n < 8; n++) await store.run('same', 'ip', String(n), 'trade-offs', run);
    await expect(store.run('same', 'ip', 'ninth', 'trade-offs', run)).rejects.toThrow(
      'AI_RATE_LIMIT',
    );
  });
});
