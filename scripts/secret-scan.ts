import nextEnv from '@next/env';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
nextEnv.loadEnvConfig(process.cwd());
const deployEnv = await readFile('.env.deploy.local', 'utf8').catch(() => '');
const secrets = [
  process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY,
  process.env.DEEPSEEK_API_KEY,
  process.env.VERCEL_OIDC_TOKEN,
  deployEnv.match(/^RENDER_API_KEY=(.+)$/m)?.[1]?.trim(),
].filter((v): v is string => !!v);
const secret = secrets[0];
if (!secret)
  throw new Error('Configure the local API key before verifying absence from public artifacts.');
const tracked = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter(Boolean);
const files = new Set(tracked.filter((f) => !f.startsWith('.env') || f === '.env.example'));
async function walk(dir: string) {
  try {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(file);
      else files.add(file);
    }
  } catch {
    /* Build artifacts are optional until first build. */
  }
}
await walk('.next/static');
let leaks = 0;
const credentialPatterns =
  /(?:sk-[A-Za-z0-9]{20,}|(?:ghp_|gho_|ghs_|github_pat_|rnd_)[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{35}|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----\s+[A-Za-z0-9+/=]{40,}|(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:@]+:[^\s@]+@|(?:CMC|COINMARKETCAP)_API_KEY\s*[:=]\s*["']?[a-f0-9]{32})/;
// Deliberate low-entropy rejection fixture, not a provider-issued credential.
// Exact configured-value checks still inspect every byte of every artifact.
const syntheticNarrativeMarker = 'sk-' + 'a'.repeat(32);
function hasCredentialFormat(bytes: Buffer) {
  return credentialPatterns.test(
    bytes
      .toString('latin1')
      .replaceAll(syntheticNarrativeMarker, '[synthetic narrative validation fixture]'),
  );
}
for (const file of files) {
  const bytes = await readFile(file);
  if (secrets.some((key) => bytes.includes(Buffer.from(key)))) {
    console.error(`Credential found in ${file}`);
    leaks++;
  }
  if (hasCredentialFormat(bytes)) {
    console.error(`Potential credential format in ${file}; inspect privately.`);
    leaks++;
  }
}
const commits = execFileSync('git', ['rev-list', '--all'], { encoding: 'utf8' })
  .trim()
  .split('\n')
  .filter(Boolean);
for (const commit of commits) {
  const archive = execFileSync('git', ['archive', commit], { maxBuffer: 100 * 1024 * 1024 });
  if (secrets.some((key) => archive.includes(Buffer.from(key)))) {
    console.error(`Credential present in commit ${commit}`);
    leaks++;
  }
  if (hasCredentialFormat(archive)) {
    console.error(`Potential credential format in commit ${commit}; inspect privately.`);
    leaks++;
  }
}
const ignored = execFileSync('git', ['check-ignore', '.env'], { encoding: 'utf8' }).trim();
if (ignored !== '.env') throw new Error('.env must be ignored.');
if (process.env.SECURITY_SCAN_URL) {
  const base = new URL(process.env.SECURITY_SCAN_URL);
  if (!['localhost', '127.0.0.1'].includes(base.hostname))
    throw new Error('Response scanning is limited to the local application.');
  for (const route of ['/', '/api/quotes', '/api/health', '/api/quotes?ids=999999']) {
    const response = await fetch(new URL(route, base), { signal: AbortSignal.timeout(10000) });
    const responseText = await response.text();
    if (secrets.some((key) => responseText.includes(key))) {
      console.error(`Credential found in local response ${route}`);
      leaks++;
    }
  }
  console.log('Scanned four public HTML/API responses without printing their contents.');
}
if (leaks) process.exitCode = 1;
else
  console.log(
    `Secret scan passed: ${files.size} source/build artifacts, ${commits.length} Git commits, .env ignored. Configured provider and deployment keys checked; no credential printed.`,
  );
