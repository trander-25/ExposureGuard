# Architecture

Exposure Guard is one Next.js 16 / React 19 codebase. Production uses a Vercel frontend and Render Node backend. A fixed before-files rewrite sends Vercel /api requests to BACKEND_API_ORIGIN; Render retains the provider credentials, cache and analysis execution. Local use leaves that variable empty and runs the full stack in one process. No database or separately maintained backend codebase is required.

## Server data path

`src/lib/cmc/client.ts` restricts authenticated calls to the official CMC host and implemented map/quotes paths. It handles timeouts, validated status and bounded retries. `schemas.ts` validates response envelopes and nullable fields. `normalizers.ts` resolves distinct token, asset and issuer identities, preserves null prices, excludes incomplete labels and applies reviewed payoff support.

`service.ts` combines ranked discovery, ETFs and selected symbols including Circle. Up to 250 reference IDs share one bulk USD quote request. Maps cache for 24 hours; quotes for 60 seconds. RequestCache deduplicates in-flight work. A still-valid successful entry can survive a failed refresh with its original timestamp and a visible delay warning. Expired catalogs fail closed. The 64-operation/hour quota and cache are per process.

`/api/quotes` exposes a fixed validated catalog, not an unrestricted proxy. `/api/assets` filters the cached map. `/api/health` reports process/configuration state without claiming provider connectivity. A limited, whitelisted provenance excerpt powers the in-product Data & API viewer.

## Browser and financial state

MarketProvider shares the catalog across routes, schedules another check one minute after each completed request, pauses automatic requests in hidden tabs, and rechecks when a tab returns. This avoids polling just before the server cache expires. The UI reports original CMC response age; it does not call reused data a live stream. Sixteen bounded snapshots retain active scenarios across minute updates for the fifteen-minute validity window. No fake response replaces a failure. Browser storage contains user holdings and metadata, not credentials or a synthesized market catalog.

`use-portfolio.ts` hydrates existing version-1 storage, preserves intentionally empty/malformed data and initializes only a first visit. `starter.ts` derives initial quantities once from real individual quotes. `use-investment-workspace.ts` owns edits, Undo, local simulation and submission invalidation.

`valuation.ts` multiplies quantities by individual token prices. `engine.ts` groups independently by crypto_id, rwa_id, issuer_id and asset_type. The primary workspace uses reference mode; the existing explicit look-through mode remains isolated and tested. `simulation.ts` adds capital without mutating saved positions. `insight.ts` explains overlap and concentration from calculated figures.

## AI interpretation

Selecting Simulate investment posts the hypothetical scenario to `/api/analyst`. The server retrieves its verified CMC catalog, repeats calculations in reference mode, builds request-owned metric/evidence IDs and sends bounded context to DeepSeek Flash. Output must validate against the schema, citation ownership and numerical rules. These checks do not independently prove every qualitative interpretation. Invalid/unavailable output leaves deterministic insight usable.

The client aborts old requests and removes old insights after inputs change. Browser cancellation does not guarantee cancellation or refund of already accepted provider work. An existing optional API investigation protocol exposes at most four scoped read-only tools. No model receives shell, wallet, trading or cross-session access. Research settings do not clutter the product workspace.

## UI and routes

AppShell provides Portfolio, Explore, Methodology, truthful CMC status and documentation links. Four computed metrics precede a balanced workspace: current exposure/holdings left, simulation/impact/insight right. Mobile uses a readable exposure → simulation → holdings sequence.

`/explore` performs local search, filtering and pagination before handing a canonical crypto_id to the workspace. `/methodology`, `/data` and `/guide` share navigation. Data evidence is read-only and limited to relevant fields.

## Trust boundaries

Authenticated CMC responses are the only runtime market source. Test fixtures are isolated under tests and never imported into fetching. Unknown metadata stays explicit. Financial calculations are separate from fetching and UI. Secrets remain in ignored server environment files. No external publication occurs without owner authorization.
