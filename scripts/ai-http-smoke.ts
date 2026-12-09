import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { aiExamplePositions } from '../src/data/demo/catalog';
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000';
const investigate = process.argv.includes('--investigate');
const response = await fetch(`${base}/api/analyst`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    positions: aiExamplePositions,
    trade: { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
    objective: 'trade-offs',
    consent: true,
    investigate,
  }),
  signal: AbortSignal.timeout(60000),
});
const report = await response.json();
console.log(
  JSON.stringify({
    httpStatus: response.status,
    aiState: report.ai?.state,
    reason: report.ai?.reason,
    snapshotId: report.snapshotId,
    finalCompletionUsage: report.ai?.usage,
    execution: report.ai?.execution,
  }),
);
await writeFile(
  `evidence/ai-http-${investigate ? 'investigation' : 'report'}.json`,
  JSON.stringify(
    {
      request: {
        method: 'POST',
        endpoint: '/api/analyst',
        hypothetical: true,
        proposedCryptoId: 38093,
        amountUsd: 2000,
        investigate,
      },
      httpStatus: response.status,
      ...report,
    },
    null,
    2,
  ),
);
assert.equal(response.status, 200);
assert.equal(report.ai?.state, 'generated');
assert.equal(report.result.after.totalValueUsd, 12000);
if (investigate)
  assert.ok(
    report.ai.execution.some((e: { step: string }) =>
      e.step.startsWith('Read-only tool executed:'),
    ),
    'No real tool execution was observed.',
  );
