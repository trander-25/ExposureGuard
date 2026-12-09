import { NextRequest, NextResponse } from 'next/server';
import { getQuotes } from '@/lib/cmc/service';
import { CmcError } from '@/lib/cmc/client';
export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  if ([...query.keys()].some((k) => k !== 'ids'))
    return NextResponse.json({ error: 'Unsupported query parameter.' }, { status: 400 });
  const ids = query.get('ids');
  if (query.getAll('ids').length > 1 || (ids && !/^\d+(,\d+){0,249}$/.test(ids)))
    return NextResponse.json(
      { error: 'Use up to 250 available RWA identifiers.' },
      { status: 400 },
    );
  try {
    // All requests share one discovery-backed batch; URL parameters never reach the upstream host.
    const catalog = await getQuotes();
    const selected = ids ? new Set(ids.split(',').map(Number)) : null;
    if (selected && [...selected].some((id) => !catalog.assets.some((asset) => asset.rwaId === id)))
      return NextResponse.json(
        { error: 'An asset is not available in the current CMC catalog.' },
        { status: 400 },
      );
    return NextResponse.json(
      {
        ...catalog,
        assets: catalog.assets.filter((a) => !selected || selected.has(a.rwaId)),
        tokens: catalog.tokens.filter((t) => !selected || selected.has(t.rwaId)),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    const code = error instanceof CmcError ? error.code : 'UNAVAILABLE';
    return NextResponse.json(
      {
        state: 'unavailable',
        error: `CMC data unavailable (${code}). Retry market data. Analysis requires a verified CMC response; no demo data is substituted.`,
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
