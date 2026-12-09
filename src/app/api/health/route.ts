import { NextResponse } from 'next/server';
export async function GET() {
  return NextResponse.json({
    service: 'Exposure Guard',
    status: 'ok',
    cmcConfigured: !!(process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY),
    deepseekConfigured: !!process.env.DEEPSEEK_API_KEY,
    aiModel: 'deepseek-flash',
    dataPolicy: 'real-only',
    demoFallbackEnabled: false,
    apiConnectivity: 'not checked by this endpoint',
  });
}
