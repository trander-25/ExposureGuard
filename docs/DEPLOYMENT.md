# Run and deploy

## Local

Use Node.js 24 LTS and npm. Dependencies are locked in package-lock.json.

```
npm ci
```

Copy `.env.example` to `.env` only if you do not already have an environment file. Set your own `CMC_API_KEY` and `CMC_BASE_URL=https://pro-api.coinmarketcap.com`. This workspace already has the user's local key; do not overwrite it. Do not use any NEXT_PUBLIC credential.

```
npm run dev
```

Open http://localhost:3000. For production:

```
npm run build
npm start
```

## Vercel

1. Publish the reviewed project to a **public** GitHub repository. `.env` is ignored; run the secret scanner before pushing.
2. Import the repository into Vercel. Select Next.js; root is the repository root. Install `npm ci`, build `npm run build`, no custom static output directory. Use Node 24.
3. Add server environment `CMC_API_KEY`; optionally add `CMC_BASE_URL`, `CMC_QUOTES_TTL_SECONDS` (minimum 300) and `CMC_METADATA_TTL_SECONDS` (default 86400). Never add a NEXT_PUBLIC version.
4. Deploy. Open `/api/health` to check configured status; open the workspace and confirm a live/cached CMC result. Health alone does not test upstream access.
5. Run the judge scenario, evidence panel, replacement scenario and mobile layout on the actual URL. Record that URL only after verification.

No database, writable deployment filesystem, paid service, user authentication or wallet is required. The JSON ETF registry and identity fixture are bundled. Server routes use Node runtime. Do not use static export, which would remove the required server API boundary.

## Credit protection

The fixed five-asset batch, minimum five-minute quote TTL, 24-hour map TTL, in-flight deduplication, cooldowns and 16-operation hourly budget protect a warm server process. Processes do not share the in-memory budget; serverless cold starts or multiple replicas can each make requests. Configure platform rate limits and account credit monitoring before substantial public traffic. Increase the allowed TTL when only the demo is needed. No paid quota service has been added.

The two endpoints are documented Basic-compatible. Account-level permissions can still differ. If unavailable, visitors see an explicit demo-fixture state and no current prices; do not present that state as a live-data demonstration.

## Publication status

No external repository, deployment, video upload, X post or DoraHacks submission has been made by this implementation. No URL is claimed. Required human steps are account authentication, publication and final submission. Local screenshots and a silent recording are prepared under docs; use the English narration script for the final presentation.
