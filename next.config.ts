import type { NextConfig } from 'next';
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  async rewrites() {
    const configured = process.env.BACKEND_API_ORIGIN?.trim();
    if (!configured) return [];
    const backend = new URL(configured);
    if (
      (backend.protocol !== 'https:' &&
        !(backend.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(backend.hostname))) ||
      backend.username ||
      backend.password ||
      backend.search ||
      backend.hash ||
      backend.pathname !== '/'
    )
      throw new Error(
        'BACKEND_API_ORIGIN must be an HTTPS origin without credentials, path, query or fragment.',
      );
    return {
      beforeFiles: [{ source: '/api/:path*', destination: `${backend.origin}/api/:path*` }],
    };
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};
export default config;
