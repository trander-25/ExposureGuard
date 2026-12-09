import 'server-only';
import { statusSchema } from './schemas';

export class CmcError extends Error {
  constructor(
    public code: string,
    public httpStatus: number,
    public retryable = false,
  ) {
    super(code);
  }
}
interface Options {
  apiKey?: string;
  fetcher?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
  timeoutMs?: number;
  maxAttempts?: number;
}
export const approvedEndpoints = [
  '/v5/real-world-assets/map',
  '/v5/real-world-assets/quotes/latest',
] as const;
export async function cmcRequest(
  endpoint: (typeof approvedEndpoints)[number],
  params: Record<string, string>,
  options: Options = {},
) {
  if (!approvedEndpoints.includes(endpoint)) throw new CmcError('ENDPOINT_NOT_ALLOWED', 400);
  const apiKey = options.apiKey ?? process.env.CMC_API_KEY ?? process.env.COINMARKETCAP_API_KEY;
  if (!apiKey) throw new CmcError('KEY_NOT_CONFIGURED', 503);
  const baseUrl = process.env.CMC_BASE_URL || 'https://pro-api.coinmarketcap.com';
  if (baseUrl !== 'https://pro-api.coinmarketcap.com') throw new CmcError('INVALID_BASE_URL', 503);
  const fetcher = options.fetcher || fetch;
  const sleep = options.sleep || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const url = new URL(endpoint, baseUrl);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const attempts = Math.min(options.maxAttempts ?? 3, 3);
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const response = await fetcher(url, {
        headers: { 'X-CMC_PRO_API_KEY': apiKey, Accept: 'application/json' },
        signal: AbortSignal.timeout(options.timeoutMs ?? 8000),
        cache: 'no-store',
      } as RequestInit);
      if (!response.ok)
        throw new CmcError(
          `HTTP_${response.status}`,
          response.status,
          response.status === 429 || response.status >= 500,
        );
      const body: unknown = await response.json();
      const parsed = statusSchema.safeParse((body as { status?: unknown })?.status);
      if (!parsed.success) throw new CmcError('INVALID_RESPONSE', 502);
      if (parsed.data.error_code !== 0) {
        const code = parsed.data.error_code;
        throw new CmcError(
          `API_${code}`,
          code === 1001 || code === 1002 ? 401 : 502,
          code === 1006,
        );
      }
      return { body, retrievedAt: new Date().toISOString(), httpStatus: response.status };
    } catch (error) {
      const safeError =
        error instanceof CmcError
          ? error
          : new CmcError(
              error instanceof Error && /timeout|abort/i.test(error.name)
                ? 'TIMEOUT'
                : 'NETWORK_OR_RESPONSE_ERROR',
              502,
              !(error instanceof SyntaxError),
            );
      if (!safeError.retryable || attempt === attempts - 1) throw safeError;
      await sleep(Math.min(2000, 300 * 2 ** attempt) + (options.random || Math.random)() * 150);
    }
  }
  throw new CmcError('UNAVAILABLE', 503);
}
