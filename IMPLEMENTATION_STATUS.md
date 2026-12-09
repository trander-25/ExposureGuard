# Exposure Guard implementation and submission status

Exposure Guard is deployed and submitted to the Real World Assets (RWA) track of Build with CMC: API Hackathon. The project owner confirmed the completed submission on 10 December 2026.

## Project links

- [Live application](https://exposure-guard-flame.vercel.app/)
- [Demo video](https://www.youtube.com/watch?v=IfY7aHAR28g)
- [DoraHacks submission](https://dorahacks.io/build/53880)
- [X/Twitter post](https://x.com/Ramboo2525/status/2130715360404050226)
- [Public repository](https://github.com/trander-25/ExposureGuard)

## Implemented product

The portfolio workspace stores quantities in the browser, values them with real individual token quotes, and separates underlying, issuer and asset-class exposure. Adding, editing, removing, Undo and Reset support portfolio management. The investment preview adds hypothetical capital without changing saved holdings.

Explore searches genuine CMC identities and passes selected tokens to the simulator. Automatic DeepSeek interpretation uses server-reconstructed calculations and a retained verified snapshot. Data & API exposes actual provenance; Methodology explains formulas and unknown coverage.

## Data and deployment

The backend authenticates to CMC map and latest quotes endpoints. Validated metadata is cached for 24 hours; quotes for 60 seconds. Active pages check each minute and recheck on return. A failed update preserves only a genuine, still-valid response with original timestamps and a delay warning. Expired or missing data fails closed.

Vercel serves the frontend and proxies same-origin API requests to Render. Provider credentials stay on the backend. Exact-origin CORS and secure session cookies protect the analyst flow. Free-backend startup has a waiting state, bounded retries and automatic continuation.

## Recorded release verification

The 9 December application release passed these checks:

- 151 unit/integration tests across 12 files
- 26 desktop/mobile browser cases locally and against production
- Actual minute refresh with a newer CMC response and unchanged saved quantities
- Seven public deployment checks covering real CMC and DeepSeek, routes, CORS, cookies, credential absence and mobile overflow
- TypeScript, ESLint, formatting, evidence validation and production builds
- A separate clean installation, tests and build without private environment files

These are recorded results for the application commits named in [the engineering review](docs/HACKATHON-REVIEW.md), rather than new test runs for a documentation update. Earlier test counts and interface designs are retained in [historical verification](docs/VERIFICATION.md).

## Technical scope

Initial allocation amounts are hypothetical; token identities and market quotes are real. Concentration does not establish investment safety. Complete fund constituents, legal ownership, reserves, custody, redemption, liquidity, correlations and regulatory suitability are outside the verified model. Process-local caches and quotas require shared enforcement before scaling across replicas.

[Architecture](docs/ARCHITECTURE.md) · [Methodology](docs/METHODOLOGY.md) · [Deployment](docs/DEPLOYMENT.md) · [API feedback](docs/API_FEEDBACK.md) · [Completed submission record](docs/HACKATHON-SUBMISSION.md).
