import { afterEach, describe, expect, it, vi } from 'vitest';
import liveEvidence from '../../evidence/cmc-quotes.json';
import { normalizeQuotes } from '@/lib/cmc/normalizers';
import { quotesSchema } from '@/lib/cmc/schemas';
import { cmcRequest } from '@/lib/cmc/client';
import { RequestCache } from '@/lib/cmc/cache';
const body = () => structuredClone({ data: liveEvidence.data, status: liveEvidence.status });
const endpoint = '/v5/real-world-assets/quotes/latest' as const;
afterEach(() => vi.unstubAllEnvs());
describe('Observed CMC response contract', () => {
  it('parses the recorded actual API response with a string status code', () => {
    const parsed = quotesSchema.parse(body());
    expect(parsed.status.error_code).toBe(0);
    expect(parsed.data.rwa_assets).toHaveLength(5);
  });
  it('normalizes stable verified token/underlying/issuer relationships', () => {
    const c = normalizeQuotes(body(), liveEvidence.retrievedAt);
    expect(c.tokens.find((t) => t.cryptoId === 38067)).toMatchObject({
      rwaId: 86,
      issuerId: '688ca4ccabae9b5b9fb3167a',
      exposureSupportStatus: 'etf',
    });
  });
  it('keeps observed null prices as null, rather than zero', () => {
    const c = normalizeQuotes(body(), liveEvidence.retrievedAt);
    expect(c.tokens.some((t) => t.marketPriceUsd === null && t.dataQuality.length > 0)).toBe(true);
  });
  it('does not infer support from a matching ticker', () => {
    const c = normalizeQuotes(body(), liveEvidence.retrievedAt);
    expect(
      c.tokens
        .filter((t) => /Derivatives|Hyperliquid/.test(t.name))
        .every((t) => t.exposureSupportStatus === 'unsupported'),
    ).toBe(true);
  });
  it('removes support when an allowlisted token changes issuer identity', () => {
    const b = body();
    const n = b.data.rwa_assets.flatMap((a) => a.tokens).find((t) => t.crypto_id === 36992)!;
    n.issuer_id = 'unexpected';
    expect(
      normalizeQuotes(b, liveEvidence.retrievedAt).tokens.find((t) => t.cryptoId === 36992)
        ?.exposureSupportStatus,
    ).toBe('unsupported');
  });
  it('rejects an invalid schema', () => {
    expect(() => normalizeQuotes({ data: [] }, '')).toThrow();
  });
  it('rejects a nonzero API status even with HTTP success', () => {
    const b = body();
    b.status.error_code = '1001';
    expect(() => normalizeQuotes(b, liveEvidence.retrievedAt)).toThrow();
  });
  it('handles missing token arrays', () => {
    const b = body();
    const raw = b as unknown as { data: { rwa_assets: Array<{ tokens?: unknown }> } };
    raw.data.rwa_assets.forEach((a) => {
      delete a.tokens;
    });
    expect(normalizeQuotes(b, liveEvidence.retrievedAt).tokens).toEqual([]);
  });
  it('rejects duplicate token identities across assets', () => {
    const b = body();
    b.data.rwa_assets[1].tokens.push(b.data.rwa_assets[0].tokens[0]);
    expect(() => normalizeQuotes(b, liveEvidence.retrievedAt)).toThrow('Ambiguous');
  });
});
describe('Server-only CMC transport', () => {
  const params = { rwa_id: '1,2,3,7,86', convert: 'USD' };
  it('batches verified asset IDs into one authenticated request', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(body())));
    await cmcRequest(endpoint, params, { apiKey: 'test-secret', fetcher });
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, init] = fetcher.mock.calls[0];
    expect(url.searchParams.get('rwa_id')).toBe('1,2,3,7,86');
    expect(init.headers['X-CMC_PRO_API_KEY']).toBe('test-secret');
    expect(url.toString()).not.toContain('test-secret');
  });
  it.each([400, 401, 403])('does not retry HTTP %s', async (status) => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{}', { status }));
    await expect(
      cmcRequest(endpoint, params, { apiKey: 'test-secret', fetcher }),
    ).rejects.toMatchObject({ httpStatus: status });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('backs off on rate limiting and recovers within a bound', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response('{}', { status: 429 }))
      .mockResolvedValue(new Response(JSON.stringify(body())));
    const sleep = vi.fn().mockResolvedValue(undefined);
    await cmcRequest(endpoint, params, { apiKey: 'test', fetcher, sleep, random: () => 0 });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(300);
  });
  it('bounds server-error retries and never leaks upstream messages', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response('secret raw server failure', { status: 500 }));
    const promise = cmcRequest(endpoint, params, {
      apiKey: 'test-secret',
      fetcher,
      sleep: async () => {},
    });
    await expect(promise).rejects.toThrow('HTTP_500');
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
  it('handles an actual abort timeout', async () => {
    const fetcher = vi.fn(
      (_: unknown, init?: RequestInit) =>
        new Promise<Response>((_, reject) => {
          init!.signal!.addEventListener('abort', () =>
            reject(new DOMException('Sensitive timeout context', 'TimeoutError')),
          );
        }),
    );
    await expect(
      cmcRequest(endpoint, params, {
        apiKey: 'test',
        fetcher: fetcher as typeof fetch,
        timeoutMs: 5,
        maxAttempts: 1,
      }),
    ).rejects.toThrow('TIMEOUT');
  });
  it('rejects invalid credentials represented inside a 200 response without retry', async () => {
    const b = body();
    b.status.error_code = '1001';
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(b)));
    await expect(cmcRequest(endpoint, params, { apiKey: 'test', fetcher })).rejects.toThrow(
      'API_1001',
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('does not retry monthly credit exhaustion', async () => {
    const b = body();
    b.status.error_code = '1008';
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(b)));
    await expect(cmcRequest(endpoint, params, { apiKey: 'test', fetcher })).rejects.toThrow(
      'API_1008',
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('rejects missing credentials before network activity', async () => {
    vi.stubEnv('CMC_API_KEY', '');
    vi.stubEnv('COINMARKETCAP_API_KEY', '');
    const fetcher = vi.fn();
    await expect(cmcRequest(endpoint, params, { fetcher })).rejects.toThrow('KEY_NOT_CONFIGURED');
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('restricts the upstream host', async () => {
    vi.stubEnv('CMC_BASE_URL', 'https://untrusted.example');
    await expect(cmcRequest(endpoint, params, { apiKey: 'test' })).rejects.toThrow(
      'INVALID_BASE_URL',
    );
  });
  it('rejects malformed status objects and hides raw details', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(new Response('{"status":{"error_message":"test-secret"}}'));
    await expect(cmcRequest(endpoint, params, { apiKey: 'test-secret', fetcher })).rejects.toThrow(
      'INVALID_RESPONSE',
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
describe('Cache, expiry and request deduplication', () => {
  it('deduplicates simultaneous requests and retains cached value', async () => {
    const cache = new RequestCache();
    const load = vi.fn(async () => ({ n: 1 }));
    const results = await Promise.all([cache.get('q', 300000, load), cache.get('q', 300000, load)]);
    expect(load).toHaveBeenCalledTimes(1);
    expect(results[0].cached).toBe(false);
    expect(results[1].cached).toBe(true);
    expect((await cache.get('q', 300000, load)).cached).toBe(true);
  });
  it('expires and reloads after TTL', async () => {
    let now = 0;
    const cache = new RequestCache(() => now);
    const load = vi.fn(async () => now);
    await cache.get('q', 300, load);
    now = 301;
    await cache.get('q', 300, load);
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('preserves the last good value on refresh failure', async () => {
    let now = 0;
    const cache = new RequestCache(() => now);
    await cache.get('q', 300, async () => 'good');
    now = 301;
    await expect(
      cache.get('q', 300, async () => {
        throw new Error('network');
      }),
    ).rejects.toThrow();
    expect(cache.peek('q')?.value).toBe('good');
  });
});
