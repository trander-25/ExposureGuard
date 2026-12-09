import { NextRequest, NextResponse } from 'next/server';
import { randomBytes, createHash } from 'node:crypto';
import { analystRequestSchema } from '@/lib/ai/contracts';
import { buildEvidenceBundle } from '@/lib/ai/bundle';
import { generateAnalysis } from '@/lib/ai/analyst';
import { AnalystStore } from '@/lib/ai/store';
import { getQuotes } from '@/lib/cmc/service';
import { requireRealCatalog } from '@/lib/cmc/catalog';
import { CmcError } from '@/lib/cmc/client';
export const runtime = 'nodejs';
export const maxDuration = 60;
const store = new AnalystStore();
async function limitedJson(request: NextRequest) {
  if (!request.headers.get('content-type')?.includes('application/json'))
    throw new Error('JSON_REQUIRED');
  if (!request.body) throw new Error('EMPTY_REQUEST');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 32768) {
      await reader.cancel();
      throw new Error('REQUEST_TOO_LARGE');
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  const allowed = [
    request.nextUrl.origin,
    ...(process.env.APP_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ];
  // Next's listener URL can be 0.0.0.0 behind a local bind or a reverse proxy.
  // The browser origin follows the incoming Host and trusted proxy protocol instead.
  const host = request.headers.get('host');
  const forwardedProtocol = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  if (host && !/[\s/@\\]/.test(host)) {
    const protocol =
      forwardedProtocol === 'https' || forwardedProtocol === 'http'
        ? `${forwardedProtocol}:`
        : request.nextUrl.protocol;
    try {
      allowed.push(new URL(`${protocol}//${host}`).origin);
    } catch {
      /* Invalid hosts do not extend the allowlist. */
    }
  }
  if (origin && !allowed.includes(origin))
    return NextResponse.json({ error: 'Origin is not allowed.' }, { status: 403 });
  let input;
  try {
    input = analystRequestSchema.parse(await limitedJson(request));
  } catch {
    return NextResponse.json(
      {
        error:
          'Use a valid hypothetical portfolio, supported transaction, research objective and explicit provider consent. Maximum one hundred positions and thirty-two kilobytes.',
      },
      { status: 400 },
    );
  }
  const candidate = request.cookies.get('eg-analyst-session')?.value;
  const session =
    candidate && /^[a-f0-9]{48}$/.test(candidate) ? candidate : randomBytes(24).toString('hex');
  const ip = createHash('sha256')
    .update(request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local')
    .digest('hex');
  try {
    let catalog;
    try {
      catalog = requireRealCatalog(await getQuotes());
    } catch {
      throw new CmcError('REAL_DATA_REQUIRED', 503);
    }
    const bundle = buildEvidenceBundle(input.positions, input.trade, catalog);
    const generated = await store.run(
      session,
      ip,
      bundle.snapshotId,
      `${input.objective}:${input.investigate ? 'investigation' : 'baseline'}`,
      () => generateAnalysis(bundle, input.objective, { investigate: input.investigate, catalog }),
    );
    const { context: _context, ...publicBundle } = bundle;
    void _context;
    const response = NextResponse.json(
      {
        ...publicBundle,
        ai: generated.value,
        model: 'deepseek-flash',
        cached: generated.cached,
        generatedAt: generated.generatedAt,
        disclosure:
          'Relevant hypothetical portfolio values, token identities, calculated metrics and evidence were sent to DeepSeek. No wallet, personal identity or credentials are included.',
      },
      { headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } },
    );
    response.cookies.set('eg-analyst-session', session, {
      httpOnly: true,
      sameSite: 'strict',
      secure: request.nextUrl.protocol === 'https:',
      path: '/api/analyst',
      maxAge: 3600,
    });
    return response;
  } catch (error) {
    if (error instanceof CmcError)
      return NextResponse.json(
        {
          state: 'unavailable',
          error:
            'Verified CMC data is unavailable. AI analysis was not started. Retry market data; no demo or fixture is substituted.',
        },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    if (error instanceof Error && error.message === 'AI_RATE_LIMIT')
      return NextResponse.json(
        {
          error:
            'AI report limit reached. Deterministic analysis remains available. Try again after the hourly budget resets.',
        },
        { status: 429, headers: { 'Retry-After': '3600', 'Cache-Control': 'no-store' } },
      );
    return NextResponse.json(
      {
        error:
          'The server could not validate this scenario. Check token identities, valuation and replacement amount. Your local deterministic analysis is unchanged.',
      },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
