import { NextRequest, NextResponse } from 'next/server';
import { getAssetMap } from '@/lib/cmc/service';
export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  if ([...request.nextUrl.searchParams.keys()].some((k) => k !== 'q'))
    return NextResponse.json({ error: 'Unsupported query parameter.' }, { status: 400 });
  const q = request.nextUrl.searchParams.get('q') || '';
  if (q.length > 80 || request.nextUrl.searchParams.getAll('q').length > 1)
    return NextResponse.json({ error: 'Search must be at most 80 characters.' }, { status: 400 });
  try {
    const result = await getAssetMap();
    return NextResponse.json({
      ...result,
      assets: result.assets.filter((a) =>
        `${a.name} ${a.symbol}`.toLowerCase().includes(q.toLowerCase()),
      ),
    });
  } catch {
    return NextResponse.json(
      {
        state: 'unavailable',
        error: 'CMC asset lookup is unavailable. Retry later; no demo catalog is substituted.',
      },
      { status: 503 },
    );
  }
}
