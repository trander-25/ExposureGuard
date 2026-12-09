import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '../../src/proxy';
afterEach(() => vi.unstubAllEnvs());
describe('API origin and CORS boundary', () => {
  it('allows the exact configured frontend and answers preflight without provider work', () => {
    vi.stubEnv('APP_ORIGINS', 'https://portfolio.example.com');
    const response = proxy(
      new NextRequest('https://backend.example.com/api/analyst', {
        method: 'OPTIONS',
        headers: {
          origin: 'https://portfolio.example.com',
          'access-control-request-method': 'POST',
          'access-control-request-headers': 'Content-Type',
        },
      }),
    );
    expect(response.status).toBe(204);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(
      'https://portfolio.example.com',
    );
    expect(response.headers.get('Access-Control-Allow-Credentials')).toBe('true');
    expect(response.headers.get('Vary')).toBe('Origin');
  });
  it('rejects unapproved origins and lookalike domains before API handling', () => {
    vi.stubEnv('APP_ORIGINS', 'https://portfolio.example.com');
    for (const origin of [
      'https://unknown.example.com',
      'https://portfolio.example.com.attacker.test',
      'null',
    ])
      expect(
        proxy(new NextRequest('https://backend.example.com/api/quotes', { headers: { origin } }))
          .status,
      ).toBe(403);
  });
  it('accepts same-origin requests behind the HTTPS host proxy and CLI requests without Origin', () => {
    vi.stubEnv('APP_ORIGINS', '');
    const response = proxy(
      new NextRequest('http://0.0.0.0/api/quotes', {
        headers: {
          origin: 'https://portfolio.example.com',
          host: 'portfolio.example.com',
          'x-forwarded-proto': 'https',
        },
      }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(
      'https://portfolio.example.com',
    );
    expect(proxy(new NextRequest('https://backend.example.com/api/health')).status).toBe(200);
  });
  it('does not permit unrelated preflight methods or custom headers', () => {
    const url = 'https://backend.example.com/api/analyst';
    expect(
      proxy(
        new NextRequest(url, {
          method: 'OPTIONS',
          headers: {
            origin: 'https://backend.example.com',
            'access-control-request-method': 'DELETE',
          },
        }),
      ).status,
    ).toBe(405);
    expect(
      proxy(
        new NextRequest(url, {
          method: 'OPTIONS',
          headers: {
            origin: 'https://backend.example.com',
            'access-control-request-method': 'POST',
            'access-control-request-headers': 'X-Unknown',
          },
        }),
      ).status,
    ).toBe(400);
  });
});
