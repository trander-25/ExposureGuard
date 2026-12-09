import { spawnSync } from 'node:child_process';
const result = spawnSync(
  process.execPath,
  ['node_modules/tsx/dist/cli.mjs', 'scripts/verify-release.ts', '--ui-only'],
  { stdio: 'inherit', windowsHide: true },
);
process.exitCode = result.status ?? 1;
