import { NextRequest, NextResponse } from 'next/server';
import { requestOriginAllowed } from '@/lib/http/origin';
export function proxy(request: NextRequest) {
  if (!requestOriginAllowed(request))
    return NextResponse.json({ error: 'Origin is not allowed.' }, { status: 403 });
  const origin = request.headers.get('origin');
  const headers = new Headers({ Vary: 'Origin' });
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Credentials', 'true');
  }
  if (request.method === 'OPTIONS') {
    const method = request.headers.get('access-control-request-method');
    if (method && !['GET', 'POST'].includes(method))
      return NextResponse.json({ error: 'Method is not allowed.' }, { status: 405 });
    const requested = (request.headers.get('access-control-request-headers') || '')
      .split(',')
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
    if (requested.some((h) => h !== 'content-type'))
      return NextResponse.json({ error: 'Request header is not allowed.' }, { status: 400 });
    headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
    headers.set('Access-Control-Max-Age', '600');
    return new NextResponse(null, { status: 204, headers });
  }
  return NextResponse.next({ headers });
}
export const config = { matcher: '/api/:path*' };
