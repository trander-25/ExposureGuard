export function requestOriginAllowed(request: { url: string; headers: Headers }) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const own = new URL(request.url);
  const allowed = new Set([
    own.origin,
    ...(process.env.APP_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ]);
  const host = request.headers.get('host');
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  if (host && !/[\s/@\\]/.test(host)) {
    try {
      allowed.add(
        new URL(
          `${protocol === 'https' || protocol === 'http' ? protocol + ':' : own.protocol}//${host}`,
        ).origin,
      );
    } catch {}
  }
  return allowed.has(origin);
}
