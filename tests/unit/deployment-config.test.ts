import { afterEach, describe, expect, it, vi } from 'vitest';
import config from '../../next.config';
afterEach(() => vi.unstubAllEnvs());
describe('Split frontend/backend deployment', () => {
  it('keeps the local and Render APIs when no backend origin is configured', async () => {
    vi.stubEnv('BACKEND_API_ORIGIN', '');
    expect(await config.rewrites!()).toEqual([]);
  });
  it('routes API calls to the fixed backend before matching Vercel route files', async () => {
    vi.stubEnv('BACKEND_API_ORIGIN', 'https://backend.example.com/');
    expect(await config.rewrites!()).toEqual({
      beforeFiles: [
        { source: '/api/:path*', destination: 'https://backend.example.com/api/:path*' },
      ],
    });
  });
  it.each([
    'http://backend.example.com',
    'https://backend.example.com/path',
    'https://user:password@backend.example.com',
    'https://backend.example.com?query=1',
  ])('rejects an invalid backend origin: %s', async (origin) => {
    vi.stubEnv('BACKEND_API_ORIGIN', origin);
    await expect(config.rewrites!()).rejects.toThrow('BACKEND_API_ORIGIN');
  });
});
