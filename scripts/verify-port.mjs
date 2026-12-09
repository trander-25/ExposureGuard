import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3003';
const child = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1'],
  { env: { ...process.env, PORT: '3003' }, stdio: 'ignore', windowsHide: true },
);
const checks = [];
try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      ready = (await fetch(`${base}/api/health`)).ok;
    } catch {}
    if (ready) break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.ok(ready, 'Next must honor PORT without a --port argument');
  for (const route of ['/api/health', '/', '/explore', '/methodology', '/data', '/guide']) {
    const response = await fetch(base + route);
    assert.equal(response.status, 200, route);
    checks.push({ route, status: response.status });
  }
  await writeFile(
    'evidence/release-port-verification.json',
    JSON.stringify(
      {
        passed: true,
        verifiedAt: new Date().toISOString(),
        port: 3003,
        explicitPortArgument: false,
        checks,
      },
      null,
      2,
    ),
  );
  console.log(
    'PORT-only production boot and all six direct routes passed. No upstream request was needed.',
  );
} finally {
  if (child.exitCode === null) {
    const stopped = new Promise((resolve) => child.once('exit', resolve));
    child.kill();
    await stopped;
  }
}
