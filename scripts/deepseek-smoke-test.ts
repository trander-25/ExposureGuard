import nextEnv from '@next/env';
import { mkdir, writeFile } from 'node:fs/promises';
nextEnv.loadEnvConfig(process.cwd());
const key = process.env.DEEPSEEK_API_KEY;
if (!key) throw new Error('DEEPSEEK_API_KEY is not configured.');
if (process.env.DEEPSEEK_MODEL !== 'deepseek-flash')
  throw new Error('Only deepseek-flash is permitted.');
const url = 'https://api.deepseek.com/chat/completions';
const retrievedAt = new Date().toISOString();
const response = await fetch(url, {
  method: 'POST',
  headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'deepseek-flash',
    thinking: { type: 'disabled' },
    response_format: { type: 'json_object' },
    max_tokens: 300,
    messages: [
      {
        role: 'system',
        content:
          'You are a portfolio exposure analyst. Output JSON only. Do not calculate or recommend trades. Given trusted facts, explain whether the underlying identity is new. Format: {"summary":"brief interpretation without numbers","evidenceIds":["fact:nvidia"]}.',
      },
      {
        role: 'user',
        content: JSON.stringify({
          evidence: [
            {
              id: 'fact:nvidia',
              statement:
                'The proposed token references an underlying asset already present, but has a new issuer.',
            },
          ],
        }),
      },
    ],
  }),
  signal: AbortSignal.timeout(25000),
});
const raw = await response.json();
const content = raw.choices?.[0]?.message?.content;
const evidence = {
  endpoint: '/chat/completions',
  method: 'POST',
  requestedModel: 'deepseek-flash',
  thinking: 'disabled',
  httpStatus: response.status,
  retrievedAt,
  returnedModel: raw.model ?? null,
  usage: raw.usage ?? null,
  finishReason: raw.choices?.[0]?.finish_reason ?? null,
  response: response.ok && typeof content === 'string' ? JSON.parse(content) : null,
  errorCode: response.ok ? null : String(raw.error?.code || 'UPSTREAM_ERROR'),
};
await mkdir('evidence', { recursive: true });
await writeFile('evidence/deepseek-smoke.json', JSON.stringify(evidence, null, 2));
console.log(
  JSON.stringify({
    httpStatus: response.status,
    model: evidence.returnedModel,
    usage: evidence.usage,
    finishReason: evidence.finishReason,
    errorCode: evidence.errorCode,
  }),
);
if (!response.ok || !evidence.response?.evidenceIds?.includes('fact:nvidia'))
  throw new Error('DeepSeek smoke did not produce a validated result; see sanitized evidence.');
