import { readFile, mkdir, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
nextEnv.loadEnvConfig(process.cwd());
const local = await readFile('.env.deploy.local', 'utf8');
const key = local.match(/^RENDER_API_KEY=(.+)$/m)?.[1]?.trim();
if (!key) throw new Error('Configure the ignored .env.deploy.local first.');
const privateValues = [
  key,
  process.env.CMC_API_KEY,
  process.env.COINMARKETCAP_API_KEY,
  process.env.DEEPSEEK_API_KEY,
  process.env.VERCEL_OIDC_TOKEN,
].filter(Boolean);
async function api(path, method = 'GET', body) {
  const response = await fetch(`https://api.render.com/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(
      `Render ${method} ${path}: HTTP ${response.status}; ${privateValues.reduce((text, value) => text.replaceAll(value, '[redacted]'), JSON.stringify(result))}`,
    );
  return result;
}
const name = 'exposure-guard-api',
  repo = 'https://github.com/trander-25/ExposureGuard';
const mode = process.argv[2] || 'status';
if (!['status', 'create', 'deploy'].includes(mode))
  throw new Error('Use status, create or deploy.');
const list = await api(`/services?name=${name}&limit=100`);
let service = list
  .map((row) => row.service)
  .find((s) => s.name === name && s.repo?.replace(/\.git$/, '') === repo);
if (mode === 'create' && !service) {
  const owners = await api('/owners?limit=100');
  if (owners.length !== 1)
    throw new Error('Choose an explicit Render workspace before creating a service.');
  const env = {
    NODE_VERSION: '24',
    CMC_API_KEY: process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY,
    CMC_BASE_URL: 'https://pro-api.coinmarketcap.com',
    CMC_QUOTES_TTL_SECONDS: '60',
    DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY,
    DEEPSEEK_BASE_URL: 'https://api.deepseek.com',
    DEEPSEEK_MODEL: 'deepseek-flash',
    APP_ORIGINS: process.env.DEPLOY_FRONTEND_ORIGINS || '',
  };
  if (!env.CMC_API_KEY || !env.DEEPSEEK_API_KEY)
    throw new Error('Provider credentials are required for this deployment.');
  const created = await api('/services', 'POST', {
    type: 'web_service',
    name,
    ownerId: owners[0].owner.id,
    repo,
    branch: 'main',
    autoDeployTrigger: 'commit',
    envVars: Object.entries(env).map(([key, value]) => ({ key, value })),
    serviceDetails: {
      runtime: 'node',
      plan: 'free',
      region: 'singapore',
      healthCheckPath: '/api/health',
      envSpecificDetails: { buildCommand: 'npm ci && npm run build', startCommand: 'npm start' },
    },
  });
  service = created.service;
}
if (!service) throw new Error('The requested Exposure Guard Render service has not been created.');
const summary = {
  id: service.id,
  name: service.name,
  url: service.serviceDetails.url,
  dashboardUrl: service.dashboardUrl,
  repo: service.repo,
  branch: service.branch,
  plan: service.serviceDetails.plan,
  region: service.serviceDetails.region,
};
await mkdir('evidence/deployment', { recursive: true });
await writeFile('evidence/deployment/render.json', JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
if (mode === 'deploy') {
  const deployment = await api(`/services/${service.id}/deploys`, 'POST', {
    clearCache: 'do_not_clear',
  });
  console.log(
    JSON.stringify({ id: deployment.id, status: deployment.status, commit: deployment.commit?.id }),
  );
}
const deploys = await api(`/services/${service.id}/deploys?limit=3`);
console.log(
  JSON.stringify(
    deploys.map((row) => ({
      id: row.deploy.id,
      status: row.deploy.status,
      createdAt: row.deploy.createdAt,
      commit: row.deploy.commit?.id,
    })),
    null,
    2,
  ),
);
