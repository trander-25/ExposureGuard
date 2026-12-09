import { NextRequest, NextResponse } from 'next/server';
import { approvedRwaIds, getQuotes } from '@/lib/cmc/service';
import { CmcError } from '@/lib/cmc/client';
export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  if ([...query.keys()].some((k) => k !== 'ids'))
    return NextResponse.json({ error: 'Unsupported query parameter.' }, { status: 400 });
  const ids = query.get('ids');
  if (
    query.getAll('ids').length > 1 ||
    (ids &&
      (!/^\d+(,\d+){0,5}$/.test(ids) ||
        ids.split(',').some((id) => !approvedRwaIds.includes(Number(id)))))
  )
    return NextResponse.json(
      { error: 'Use up to six supported RWA identifiers.' },
      { status: 400 },
    );
  try {
    // All requests share one fixed six-asset upstream batch, preventing parameter cache busting.
    const catalog = await getQuotes();
    const selected = ids ? new Set(ids.split(',').map(Number)) : null;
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
