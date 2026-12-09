import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { catalogFixture, aiExamplePositions } from '../fixtures/catalog';
import { validReport } from '../fixtures/ai-report';
vi.mock('@/lib/cmc/service', () => ({
  getQuotes: vi.fn(async () => catalogFixture()),
  getQuoteSnapshot: vi.fn(() => null),
}));
vi.mock('@/lib/ai/analyst', () => ({
  generateAnalysis: vi.fn(async () => ({
    state: 'generated',
    report: validReport(),
    reason: null,
    execution: [],
    usage: { totalTokens: 150 },
    returnedModel: 'deepseek-flash',
  })),
}));
import { POST } from '@/app/api/analyst/route';
import { generateAnalysis } from '@/lib/ai/analyst';
const input = () => ({
  positions: aiExamplePositions,
  trade: { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
  objective: 'trade-offs',
  consent: true,
});
function request(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest('https://exposure.example/api/analyst', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}
beforeEach(() => vi.clearAllMocks());
describe('Analyst server boundary', () => {
  it('accepts the real browser host when Next binds to an internal listener address', async () => {
    const req = new NextRequest('http://0.0.0.0:3000/api/analyst', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
      },
      body: JSON.stringify(input()),
    });
    expect((await POST(req)).status).toBe(200);
  });
  it('rejects foreign origins before touching providers', async () => {
    const r = await POST(request(input(), { origin: 'https://evil.example' }));
    expect(r.status).toBe(403);
    expect(generateAnalysis).not.toHaveBeenCalled();
  });
  it('rejects absent consent and unsupported proxy parameters', async () => {
    for (const body of [
      { ...input(), consent: false },
      { ...input(), model: 'other' },
      { ...input(), url: 'https://evil.example' },
    ])
      expect((await POST(request(body))).status).toBe(400);
    expect(generateAnalysis).not.toHaveBeenCalled();
  });
  it('caps streamed request bytes without returning private input', async () => {
    const r = await POST(request({ value: 'x'.repeat(40000) }));
    expect(r.status).toBe(400);
    expect((await r.text()).length).toBeLessThan(500);
    expect(generateAnalysis).not.toHaveBeenCalled();
  });
  it('returns backend facts with private cache headers and a secure scoped session', async () => {
    const response = await POST(request(input()));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    const cookie = response.headers.get('set-cookie')!;
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=strict');
    const body = await response.json();
    expect(body.result.after.totalValueUsd).toBe(12000);
    expect(body.context).toBeUndefined();
    expect(body.disclosure).toContain('sent to DeepSeek');
    const again = await POST(request(input(), { cookie: cookie.split(';')[0] }));
    const cached = await again.json();
    expect(cached.cached).toBe(true);
    expect(generateAnalysis).toHaveBeenCalledTimes(1);
  });
});

it('rejects an unknown requested market snapshot before starting AI', async () => {
  const response = await POST(request({ ...input(), marketTimestamp: '2026-01-01T00:00:00.000Z' }));
  expect(response.status).toBe(409);
  expect(generateAnalysis).not.toHaveBeenCalled();
});
