# Deploy Exposure Guard: Vercel frontend and Render backend

The free backend can sleep between visits. While its first quote request waits, the frontend shows “Preparing your workspace” with automatic continuation. Initial network/502/503/504 failures receive at most three attempts, five seconds apart; the first request allows 90 seconds and later attempts 15 seconds each. Other errors and invalid response schemas are not startup-retried. Persistent failures show the ordinary retry action. This is a loading state, not an uptime guarantee or synthetic data fallback.

## Placement

The submitted live application uses [exposure-guard-flame.vercel.app](https://exposure-guard-flame.vercel.app/). The backend health endpoint is [exposure-guard-api.onrender.com/api/health](https://exposure-guard-api.onrender.com/api/health). [Hackathon entry and public materials](HACKATHON-SUBMISSION.md).

One Next.js codebase runs locally as a full-stack app. Production is split:

- **Vercel:** pages, static assets and a fixed before-files API rewrite.
- **Render:** Node API execution, CMC/DeepSeek credentials, caches, snapshot validation and analysis.
- **Browser:** local holdings and deterministic previews; calls same-origin `/api`.

Set `BACKEND_API_ORIGIN` on Vercel to the actual Render HTTPS origin **before building**. Leave it unset on Render and locally, otherwise a backend can proxy back to itself. The validated configuration rejects credentials, paths, fragments, queries and non-HTTPS public origins.

## Render

Use the existing `render.yaml` or the idempotent `scripts/deploy-render.mjs create` helper. The helper reads a private `RENDER_API_KEY` from ignored `.env.deploy.local`; it never prints credentials.

`node scripts/deploy-render.mjs status` reads status; `node scripts/deploy-render.mjs deploy` starts a deployment of the latest main commit. Automatic push deployments require Render's GitHub app to have access to this repository; a public clone URL alone does not establish Git provider authorization.

- Node 24, free web service, one instance.
- Repository: `https://github.com/trander-25/ExposureGuard`, branch `main`.
- Build: `npm ci && npm run build`.
- Start: `npm start`; bind 0.0.0.0 and honor Render's PORT.
- Health: `/api/health`.
- Server-only variables: `CMC_API_KEY`, `DEEPSEEK_API_KEY`, official base URLs, `DEEPSEEK_MODEL=deepseek-flash`.
- `APP_ORIGINS`: comma-separated actual frontend origins, exact scheme/host/port; no wildcard.

Do not use static export. Free services can sleep and incur startup delay; the client allows a longer initial quote-request window. No paid compute plan is selected by the helper.

## Vercel

Use the linked `exposure-guard` project, Node 24 and Next.js framework preset. Install: `npm ci`. Build: `npm run build`.

Set `BACKEND_API_ORIGIN` in Production (and Preview only when that environment has an approved backend origin). Provider API keys do not belong on this frontend deployment. `next.config.ts` uses a before-files rewrite for `/api/:path*`, so requests reach Render instead of the co-located local API route implementation.

The public production demo must be accessible without Vercel authentication. Local environment files, deployment credentials, recordings, research evidence and build artifacts are excluded from CLI uploads by `.vercelignore`.

## Origin, CORS and cookies

`src/proxy.ts` applies only to API paths. Exact approved origins receive `Access-Control-Allow-Origin`, credential support and `Vary: Origin`. Preflight supports GET/POST and Content-Type; unrelated methods/headers and unapproved origins are rejected before provider work. The analyst route uses the same origin decision.

Normal frontend requests stay on the Vercel origin and are proxied to Render. No browser-side API key or permissive CORS workaround is needed. Validate that AI responses preserve the HttpOnly session cookie through the proxy.

After creating a new preview URL, explicitly add that origin if it must call the backend. Do not use an unrestricted `*.vercel.app` allowlist.

## Verification

Local: `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`. `node scripts/verify-port.mjs` verifies PORT-only boot and six direct routes. The full release verifier requires production on 3001 and starts genuine missing-credential servers on 3002.

Public checks must verify:

1. Backend and proxied frontend health return actual configuration state.
2. Actual quote response, CMC timestamp and required identities; no fixtures or fabricated fallback.
3. Fresh portfolio, new-capital comparison and genuine AI result or honest failure.
4. Exact allowed-origin preflight, unapproved-origin rejection and cookie handling.
5. Direct page navigation, responsive chooser/document navigation and no browser errors.
6. Provider/deployment keys absent from tracked files, client bundles, Git history and public responses.

Executed URLs, commit IDs and results belong in `evidence/deployment/` and RELEASE-REPORT.md. A build-ready or allocated domain is not a verified live deployment.

## Operating limits

Maps cache 24 hours, quotes 60 seconds. A bounded genuine snapshot can survive refresh failure until expiry, with a visible delay state. Cache, deduplication, cooldown and the 64-logical-operation/hour budget are process-local; each operation may retry. Minute refreshes can consume about 60 quote credits per active hour. Hidden tabs pause automatic requests. Monitor actual account usage before broad traffic and after the temporary hackathon tier ends.

AI has a 32 KiB request cap, 100-holding limit, bounded model context/output, ten-minute private report cache and hourly session/IP/process limits. Existing provider charges can apply. No hosting subscription or credits are purchased.

A health response tests process/configuration, not upstream connectivity. Retain valid CMC access after temporary hackathon entitlements expire; Basic compatibility is documented, not demonstrated by an actual account downgrade.

GitHub publication and both deployments are complete. The project owner also confirmed the completed hackathon submission; its published video, DoraHacks entry and X post are listed in [the submission record](HACKATHON-SUBMISSION.md).
