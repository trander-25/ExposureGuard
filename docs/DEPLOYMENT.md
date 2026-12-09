# Run and deploy ExposureGuard AI

## Local

Node.js 24 LTS and npm:

```
npm ci
npm run dev
```

Open http://localhost:3000. This workspace already has the user's local keys in ignored .env. On a new checkout, copy .env.example only if no environment file exists and configure CMC_API_KEY and DEEPSEEK_API_KEY privately.

Required/default server settings:

```dotenv
CMC_BASE_URL=https://pro-api.coinmarketcap.com
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-flash
```

Never prefix credentials with NEXT_PUBLIC. Optional CMC_QUOTES_TTL_SECONDS is bounded to 300–900; metadata defaults to 86400. APP_ORIGINS can list additional explicitly approved application origins. Relative /api requests require no localhost URL in production.

Production:

```
npm run build
npm start
```

## Deployment architecture

The existing Next.js app already supplies a backend. Deploy this **one application** to Vercel, or to Render as an alternative. No second backend, database, authentication or wallet layer was introduced. Splitting Vercel frontend and Render backend is unnecessary for this MVP.

## Vercel

1. Publish the reviewed public GitHub repository after running the secret scan.
2. Import the repository as Next.js, Node 24. Install npm ci; build npm run build; leave the framework output directory automatic. Do not use static export.
3. Configure CMC_API_KEY, DEEPSEEK_API_KEY and the documented server defaults. Optional APP_ORIGINS should use exact scheme/host/port values; no wildcard.
4. Deploy and verify /api/health, CMC data state, the golden scenario, an actual DeepSeek report, citations and mobile layout. The analyst route sets maxDuration=60; its bounded AI phase is 28 seconds.
5. Only record a deployment URL after verifying the actual site.

## Render alternative

render.yaml defines the same Node web application, build command npm ci && npm run build, start npm start and health path /api/health. Node 24 is specified. Set the two keys as private environment values. Choose a hosting plan in your own account; no plan, service or credits have been purchased by this implementation. Next binds 0.0.0.0 and honors Render's PORT environment.

After a cold start, wait for the real server response. Health reports configuration presence, not upstream connectivity. Validate an actual CMC/DeepSeek workflow before calling the deployment complete.

Market data is real-only: missing/invalid CMC access returns 503 and blocks analysis. No demo catalog or expired-cache fallback is substituted. Run npm run verify:live against the local production app for the complete actual-provider verification, including isolated failure servers; see REAL_DATA_VERIFICATION.md.

## Traffic and provider budgets

CMC uses a fixed six-asset batch, minimum five-minute quote cache, 24-hour map cache, in-flight deduplication, cooldowns and at most 16 logical upstream operations per warm process/hour. Transient retries are bounded; an operation can have up to three network attempts.

AI uses explicit user action/consent, guided objectives, one-to-thirty positions, a 32 KiB request cap, bounded context/output, ten-minute private report caching and per-session/IP/process hourly limits. Optional tool investigation is one planning round with at most four read-only calls. No unrestricted proxy exists.

These caches/quotas are process-local. Multiple replicas/cold serverless instances do not share a global quota. Configure platform traffic limits and account credit monitoring before high public traffic. DeepSeek usage can incur charges on the existing account; missing/empty-balance/invalid credentials fall back honestly to deterministic analytics. Core CMC endpoints are documented Basic-compatible; the account tier was not independently queried.

## Publication status

No external repository, deployment, video upload, X post or DoraHacks submission has been published. Account access and external publication authorization remain human steps. Source, configuration, screenshots, evidence and submission drafts are ready for review; no external URL is fabricated.
