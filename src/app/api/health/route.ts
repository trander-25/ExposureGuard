import { NextResponse } from 'next/server';
export async function GET() {
  return NextResponse.json({
    service: 'Exposure Guard',
    status: 'ok',
    cmcConfigured: !!(process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY),
    apiConnectivity: 'not checked by this endpoint',
  });
}
