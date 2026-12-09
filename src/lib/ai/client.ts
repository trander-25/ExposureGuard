import 'server-only';
import { toolCallsSchema } from './tools';
import type { ToolCall, toolDefinitions } from './tools';
export type AiMessage = {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
};
export class DeepSeekError extends Error {
  constructor(
    public code: string,
    public retryable = false,
  ) {
    super(code);
  }
}
export interface Completion {
  content: string;
  returnedModel: string;
  usage: {
    promptTokens: number | null;
    completionTokens: number | null;
    totalTokens: number | null;
  };
  finishReason: string;
}
async function requestCompletion(
  body: Record<string, unknown>,
  options: { fetcher?: typeof fetch; key?: string; timeoutMs?: number; signal?: AbortSignal } = {},
) {
  const key = options.key ?? process.env.DEEPSEEK_API_KEY;
  if (!key) throw new DeepSeekError('AI_KEY_NOT_CONFIGURED');
  if ((process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com') !== 'https://api.deepseek.com')
    throw new DeepSeekError('AI_INVALID_BASE_URL');
  if ((process.env.DEEPSEEK_MODEL || 'deepseek-flash') !== 'deepseek-flash')
    throw new DeepSeekError('AI_MODEL_NOT_ALLOWED');
  try {
    const signal = options.signal
      ? AbortSignal.any([options.signal, AbortSignal.timeout(options.timeoutMs ?? 14000)])
      : AbortSignal.timeout(options.timeoutMs ?? 14000);
    const response = await (options.fetcher || fetch)('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal,
      body: JSON.stringify({
        ...body,
        model: 'deepseek-flash',
        thinking: { type: 'disabled' },
        stream: false,
      }),
    });
    if (!response.ok)
      throw new DeepSeekError(
        `AI_HTTP_${response.status}`,
        response.status === 429 || response.status >= 500,
      );
    return await response.json();
  } catch (error) {
    if (error instanceof DeepSeekError) throw error;
    throw new DeepSeekError(
      error instanceof Error && /timeout|abort/i.test(error.name)
        ? 'AI_TIMEOUT'
        : 'AI_NETWORK_OR_RESPONSE_ERROR',
      !(error instanceof SyntaxError),
    );
  }
}
export async function deepseekCompletion(
  messages: AiMessage[],
  options: { fetcher?: typeof fetch; key?: string; timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<Completion> {
  const raw = await requestCompletion(
    { response_format: { type: 'json_object' }, max_tokens: 1800, messages },
    options,
  );
  const choice = raw.choices?.[0];
  if (
    choice?.finish_reason !== 'stop' ||
    typeof choice.message?.content !== 'string' ||
    !choice.message.content.trim()
  )
    throw new DeepSeekError('AI_EMPTY_OR_TRUNCATED', true);
  if (choice.message.content.length > 18000) throw new DeepSeekError('AI_RESPONSE_TOO_LARGE');
  const numeric = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;
  return {
    content: choice.message.content,
    returnedModel: typeof raw.model === 'string' ? raw.model.slice(0, 100) : 'not supplied',
    finishReason: choice.finish_reason,
    usage: {
      promptTokens: numeric(raw.usage?.prompt_tokens),
      completionTokens: numeric(raw.usage?.completion_tokens),
      totalTokens: numeric(raw.usage?.total_tokens),
    },
  };
}
export async function deepseekToolPlan(
  messages: AiMessage[],
  tools: typeof toolDefinitions,
  options: { fetcher?: typeof fetch; key?: string; timeoutMs?: number } = {},
) {
  const raw = await requestCompletion(
    { messages, tools, tool_choice: 'auto', max_tokens: 550 },
    { ...options, timeoutMs: options.timeoutMs ?? 6500 },
  );
  const calls = toolCallsSchema.parse(raw.choices?.[0]?.message?.tool_calls || []);
  return { role: 'assistant' as const, content: null, tool_calls: calls };
}
