import nextEnv from '@next/env';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { getQuotes } from '../src/lib/cmc/service';
import { buildEvidenceBundle } from '../src/lib/ai/bundle';
import { generateAnalysis } from '../src/lib/ai/analyst';
import { deepseekCompletion } from '../src/lib/ai/client';
import { validateAiReport } from '../src/lib/ai/validate';
import { aiExamplePositions } from '../src/data/demo/catalog';
nextEnv.loadEnvConfig(process.cwd());
const catalog = await getQuotes();
const bundle = buildEvidenceBundle(
  aiExamplePositions,
  { mode: 'add', cryptoId: 38093, amountUsd: 2000 },
  catalog,
);
assert.equal(bundle.result.before.totalValueUsd, 10000);
assert.equal(bundle.result.after.totalValueUsd, 12000);
assert.equal(bundle.result.after.uniqueUnderlyingCount, 3);
assert.equal(bundle.result.after.uniqueIssuerCount, 3);
const ai = await generateAnalysis(bundle, 'trade-offs', {
  investigate: process.argv.includes('--investigate'),
  catalog,
  completion: async (messages, options) => {
    const response = await deepseekCompletion(messages, options);
    await writeFile('.cmc-cache/ai-debug.json', response.content);
    try {
      validateAiReport(JSON.parse(response.content), bundle);
    } catch (error) {
      console.log(
        JSON.stringify({ validationError: error instanceof Error ? error.message : 'unknown' }),
      );
    }
    return response;
  },
});
const evidence = {
  method: 'POST',
  endpoint: '/chat/completions',
  requestedModel: 'deepseek-flash',
  thinking: 'disabled',
  retrievedAt: new Date().toISOString(),
  catalogState: catalog.state,
  snapshotId: bundle.snapshotId,
  ai,
  metrics: bundle.metrics,
  evidence: bundle.evidence,
  limitations: bundle.limitations,
};
await writeFile('evidence/deepseek-report.json', JSON.stringify(evidence, null, 2));
console.log(
  JSON.stringify({
    state: ai.state,
    reason: ai.reason,
    model: ai.returnedModel,
    usage: ai.usage,
    snapshotId: bundle.snapshotId,
    findings: ai.report?.findings.length,
    execution: ai.execution,
  }),
);
assert.equal(ai.state, 'generated', 'The real DeepSeek report did not pass grounding validation.');
