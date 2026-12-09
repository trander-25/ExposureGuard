# Release implementation and deployment report

Verified on 9 December 2026. This report distinguishes executed checks from scope limits. Detailed real-provider and public-deployment evidence is linked below.

This report records the earlier deployed baseline and its 147-test verification. The subsequent freshness, startup recovery, portable CI integrity and submission review is documented in [Hackathon readiness review](HACKATHON-REVIEW.md), including the newer test totals and remaining submission requirements.

## Running application

- Frontend: [Vercel production](https://exposure-guard-tranders-projects.vercel.app).
- Backend: [Render health](https://exposure-guard-api.onrender.com/api/health).
- Public source: [trander-25/ExposureGuard](https://github.com/trander-25/ExposureGuard).
- Additional verified Vercel alias: https://exposure-guard-flame.vercel.app.
- Render service: exposure-guard-api, Singapore, free plan.
- Both services are connected to main. Initial deployed source commit: 60f24ce; subsequent documentation/evidence commits are verified separately in the deployment record.

## Implemented

Retained Next.js 16, React 19, TypeScript, Tailwind, shadcn/Radix, Recharts and Node 24. Removed four unused previous-workspace components and the unused cn dependency after checking imports.

The home route is a working Portfolio overview: four computed metrics, current-exposure donut and dimension tabs, bounded editable holdings, and a new-capital simulator with four paired impact rows and deterministic insight. The primary desktop controls/results fit 1440×900 and 1366×768; mobile follows exposure → simulation → holdings.

Explore uses genuine CMC token identities, local filters/pagination and Add/Simulate handoff. First-visit allocation targets initialize quantities from actual positive individual quotes, preferring Circle and NVIDIA bStocks. Existing quantities, empty storage and malformed saved data remain preserved.

Automatic DeepSeek interpretation is grounded in the same verified market snapshot and authoritative server calculations. Missing or invalid AI output leaves the deterministic comparison usable; no canned AI report or market-price fallback is substituted.

## Navigation and Add asset checks

- Fixed the actual obscured chooser: the old desktop list was constrained by the short Add asset dialog, leaving about 50px of result space. The desktop popup now uses viewport collisions; narrow/short viewports use a nested searchable dialog with protected focus and bounded scrolling.
- Selected the first unfiltered result at 1366×768, 390×844, 390×500, 320×568 and 844×390. Tests check actual hit targets and visible complete rows, not just popup bounds.
- Kept the main navbar sticky; all seven Methodology links were clicked. Target headings remain below the sticky controls, active sections update and Portfolio navigation remains usable.
- Mobile/tablet documentation uses a compact native section selector instead of a long horizontal list.
- Removed the requested holdings/scroll and portfolio/preset labels. Native scrolling and useful actions remain.
- Corrected definition-list/tab semantics, inline-link identification, focus return and keyboard access to the scrollable API excerpt.
- Corrected nonzero values rounded to zero: small weights use threshold labels, deltas preserve direction, and the deterministic insight describes small movements honestly.

The implementation follows the [WCAG focus-not-obscured guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [scroll margin behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top) and [VisualViewport API](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport). Short viewport tests simulate constrained space; physical iOS/Android keyboard behavior has not been independently certified.

## Routes and actual CMC endpoints

Product: /, /explore, /methodology, /data, /guide.

Internal: /api/quotes, /api/assets, /api/analyst, /api/health.

CMC dependencies:

| Method | Exact path |
|---|---|
| GET | /v5/real-world-assets/map |
| GET | /v5/real-world-assets/quotes/latest |

Both paths succeeded with actual authentication and are published as Basic-compatible. No premium-only endpoint powers the core. The public check observed 231 reference assets and 754 named tokens; this is a dated observation, not a fixed product count.

## Calculations

Quantity × individual token price; distinct crypto_id/rwa_id/issuer_id/asset_type grouping; full new-capital revaluation; before/after percentages and percentage-point deltas; largest known underlying allocation; separate underlying/issuer/class HHI with unknown groups excluded without renormalization. Primary ETF grouping remains at the reference fund.

The mandatory fixed-input cases establish 70% initial gold, 20% NVIDIA and 10% Circle; a $5,000 NVIDIA addition gives 46.67% NVIDIA and gold, 53.33% equities and underlying HHI 0.44 versus 0.54. Adding to gold gives 80%; zero changes nothing; missing issuers remain Unknown. Runtime never imports those test fixtures.

## Executed verification

| Check | Result |
|---|---|
| Unit/integration and financial acceptance | 147 passed across 11 test files |
| Production browser suite, local | 22 passed |
| Production browser suite, public Vercel/Render | 22 passed in 58.1 seconds |
| Public real DeepSeek report test | Passed; output validated against $15,000 / HHI 0.44 |
| Local full real-provider release verifier | All 15 checks passed |
| TypeScript, ESLint, Prettier | Passed |
| Production build | Passed locally and on both hosting services |
| PORT-only production boot | Passed; six direct routes returned 200 |
| Secret scan | Provider, Render and Vercel OIDC values checked without printing them; tracked/build artifacts and Git history passed |
| Independent UI review | Initial precision finding corrected; reviewer disposition ship for the scored fix |

Selected axe checks passed on the workspace, forms, chooser and documentation. Local release verification includes 80 real token identities with hypothetical quantities, six viewport sizes, unknown-snapshot rejection before AI, saved-state preservation, and genuinely unconfigured CMC/DeepSeek production servers.

[Real-provider checks](../evidence/release-verification.json) · [Public checks](../evidence/deployment/public-verification.json) · [PORT check](../evidence/release-port-verification.json) · [Fresh UI review and scoped verdict](RELEASE-UI-REVIEW.md).

## Split deployment and security

Vercel serves the frontend and sends /api calls through a fixed before-files rewrite to Render. CMC/DeepSeek credentials are present only on Render. Local environment and deployment-credential files are Git-ignored and excluded from CLI uploads.

The actual backend and frontend preflight checks return the exact approved origin and credential support; unapproved origins return 403. No wildcard CORS policy is used. The actual proxied AI response sets Secure, HttpOnly and SameSite=Strict session-cookie flags.

Public frontend and Render quote responses matched the same genuine CMC timestamp. Public HTML, quote/AI responses and loaded first-party JavaScript were scanned for configured credentials. Health responses confirm configuration, while actual quote/model calls separately prove upstream connectivity.

The official Vercel playbook was followed: global CLI, standalone guidance fallback, user-wide OAuth MCP connection and authenticated checks. [Verified agent setup](VERCEL-SETUP.md).

## Screenshots and recording

Current public screenshots: [desktop](screenshots/deployment/portfolio-1440.png), [mobile with actual generated insight](screenshots/deployment/portfolio-390.png).

The release screenshot directory contains six workspace sizes, dimension tabs, Explorer, documentation, before/after chooser states, anchored navigation, 80 holdings, expanded precision comparison, zero investment and genuine provider-unavailable states. Draft/before images are historical evidence, not the shipped UI.

A 62.44-second silent browser recording of the actual CMC/DeepSeek flow is available locally as docs/demo-recording/exposure-guard-release.mp4 and .webm, ignored by Git. Its first frame was inspected. [Recording evidence](../evidence/release-demo-recording.json) · [English narration and recording instructions](DEMO_SCRIPT.md).

## Documentation

README.md now provides the product explanation, live URLs, walkthrough, reproducible example, exact endpoints and evidence, architecture, setup, validation, deployment, API feedback and hackathon fit. PRODUCT.md and token-bearing DESIGN.md describe the current implementation; the ignored Impeccable sidecar was regenerated.

Architecture, Methodology, API integration/feedback, Deployment, Demo script, Vercel setup and Hackathon submission documents were refreshed. Earlier UI/verification records are clearly marked historical.

## Remaining owner submission actions

Public repository and application are available. Upload/review the demo video, create the required X post using the actual DoraHacks and video URLs with #BuildwithCMC, paste the X URL in the portal, select Real World Assets and submit. No social message, video upload or hackathon entry has been published by this work. [Checklist and drafts](HACKATHON-SUBMISSION.md).

## Limitations and blockers

- No wireframe image was attached. The written hierarchy was implemented; direct image matching remains unverified.
- DoraHacks displayed human verification to automated access. Portal-specific inspection/submission remain owner actions.
- Basic endpoint compatibility follows official documentation; a real account downgrade was not performed.
- Initial amounts are hypothetical. Missing/stale quotes remain unvalued. Raw chain scaling and corporate-action multipliers are not normalized; use displayed tradable units.
- Full fund constituents, unsupported payoffs/chain relationships, custody, reserves, solvency, ownership, redemption, liquidity, correlations and regulatory suitability are outside verified scope.
- AI schema/citation/numerical checks establish grounded structure and lineage, not independent proof of every qualitative interpretation.
- Cache and quotas are process-local. Free Render instances can sleep; cold starts and upstream outages can affect availability.
- There is no first-time-user study, physical-device matrix or complete accessibility certification.
