import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { mapSchema, quotesSchema } from '../src/lib/cmc/schemas';
import { normalizeQuotes } from '../src/lib/cmc/normalizers';
import { demoCatalog } from '../tests/fixtures/catalog';
const hashes: Record<string, string> = {};
const updateIntegrity = process.argv.includes('--update-integrity');
for (const name of ['cmc-map', 'cmc-quotes', 'cmc-tesla']) {
  const path = `evidence/${name}.json`;
  const raw = await readFile(path, 'utf8');
  const evidence = JSON.parse(raw);
  assert.equal(evidence.httpStatus, 200);
  const payload = { status: evidence.status, data: evidence.data };
  const parsed = name === 'cmc-map' ? mapSchema.parse(payload) : quotesSchema.parse(payload);
  assert.equal(parsed.status.error_code, 0);
  // Git normalizes text to LF; Windows working copies can still contain CRLF.
  hashes[path] = createHash('sha256').update(raw.replace(/\r\n/g, '\n')).digest('hex');
  if (name === 'cmc-quotes') {
    const tesla = JSON.parse(await readFile('evidence/cmc-tesla.json', 'utf8'));
    const combined = {
      ...payload,
      data: {
        rwa_assets: [
          ...payload.data.rwa_assets,
          ...tesla.data.rwa_assets.filter(
            (a: { rwa_id: number }) =>
              !payload.data.rwa_assets.some((b: { rwa_id: number }) => b.rwa_id === a.rwa_id),
          ),
        ],
      },
    };
    const catalog = normalizeQuotes(combined, evidence.retrievedAt);
    for (const expected of demoCatalog.tokens) {
      const actual = catalog.tokens.find((t) => t.cryptoId === expected.cryptoId);
      assert.ok(actual, `Missing demo token ${expected.cryptoId}`);
      assert.equal(actual.rwaId, expected.rwaId);
      assert.equal(actual.issuerId, expected.issuerId);
      assert.notEqual(actual.exposureSupportStatus, 'unsupported');
    }
    console.log(
      `Verified ${demoCatalog.tokens.length} token/RWA/issuer mappings against recorded successful responses.`,
    );
  }
}
if (updateIntegrity) {
  await writeFile(
    'evidence/integrity.json',
    JSON.stringify(
      {
        algorithm: 'sha256',
        scope:
          'Sanitized evidence UTF-8 bytes with canonical LF line endings, NOT original HTTP response bytes',
        files: hashes,
      },
      null,
      2,
    ),
  );
} else {
  const recorded = JSON.parse(await readFile('evidence/integrity.json', 'utf8'));
  assert.deepEqual(
    hashes,
    recorded.files,
    'Evidence bytes changed. Inspect the change, then intentionally regenerate with --update-integrity.',
  );
}
console.log('Evidence schemas, statuses and sanitized-file integrity checks passed.');
