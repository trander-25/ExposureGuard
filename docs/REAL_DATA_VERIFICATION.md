> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# Production verification with actual providers

First verified on 9 December 2026 at 18:30 Vietnam time, then re-run successfully after the guided product UX update. The latest exact timestamp is recorded in evidence/real-system-verification.json. The application has a real-only market-data policy. Previous automatic demo-catalog initialization and the analyst route's demo fallback were removed. Market-data fixtures live under tests/fixtures and have no application import path.

## Actual verification

`npm run verify:live` passed **15 checks** against the production build at localhost:3001. It uses installed Chrome, actual HTTP requests and the configured CMC/DeepSeek accounts. There is no request interception, fulfilled route, canned response or fixture import in this script.

- Checked production configuration: dataPolicy=real-only, demoFallbackEnabled=false.
- Retrieved actual CMC data, then made an independent direct CMC request and matched all ten reviewed token/underlying/issuer identities.
- Checked real CMC asset lookup and preserved source/retrieval timestamps.
- Ran the real browser's NVIDIA/Tesla/gold add-capital scenario: NVIDIA 30% -> 41.6667%, references three -> three, issuers two -> three.
- Generated and validated a real DeepSeek Flash report with actual bounded native tools and current-snapshot calculation/source citations.
- Inspected evidence, actual generated content, desktop/mobile Axe results and widths 1440, 390 and 320; no page overflow or uncaught runtime errors in the main workflow.
- Confirmed persistence and that reload does not trigger paid AI requests.
- Ran replacement and exported real catalog provenance; preserved the original ETF look-through example.
- Generated a second real AI report: Apple from an existing issuer increases references to four while issuers remain two.
- Built a mobile portfolio manually, valued two PAXG using its actual individual CMC quote, edited/removed USD positions and verified persistence.
- Started a separate production server with the CMC credential genuinely absent: real backend HTTP 503, disabled analysis and no demo replacement.
- Started a separate production server with the DeepSeek credential genuinely absent: explicit AI unavailable, no generated narrative, and real-CMC deterministic calculations remain available.

Evidence: [verification record](../evidence/real-system-verification.json), [actual golden AI response](../evidence/real-system-ai.json), [actual Apple response](../evidence/real-system-apple.json). Screenshots: [generated report](screenshots/real-only-report.png), [mobile](screenshots/real-only-mobile.png), [CMC unavailable](screenshots/real-only-cmc-unavailable.png).

The failure checks exercise actual missing-credential configurations. They are not claims of observed upstream authentication outages or arbitrary provider failures. Historical deterministic test results remain documented separately and are not used as proof of these live checks.

## Runtime guarantees and limits

The recorded build accepts only a nonempty validated live/cached CMC catalog, consistent identities and valid response/retrieval times within fifteen minutes. No expired-cache recovery or demo fallback is used. A failed CMC request stops analysis; entered portfolio positions remain stored. That build refreshed every five minutes; the submitted release checks each minute, as described in [CMC integration](API_INTEGRATION.md). Cached means an actual prior response, preserving its original times; it does not mean synthetic data.

Individual prices still have independent source timestamps; quantity mode requires a positive fresh token-specific quote. Missing prices remain unavailable. USD notionals and example allocations are explicitly hypothetical user inputs, not wallet holdings. SPY constituent weights are a real, partial State Street snapshot dated 2026-12-07, not a live holdings feed.

DeepSeek runs only on explicit consent/action and its validated report cannot supply authoritative arithmetic. Provider availability and every possible model interpretation cannot be guaranteed permanently. Process-local quotas remain a deployment limitation. These checks establish observed behavior for the recorded build/run.

## Reproduce

Configure both server-side keys in ignored .env, then:

```powershell
npm ci
npm run build
npm run start -- --port 3001
```

In another terminal:

```powershell
npm run verify:live
```

Port 3002 must be free for isolated failure servers; the script stops its own child servers. This verification consumes actual CMC requests and two DeepSeek report generations, including one optional planner call. Saved final-completion token usage excludes planner/earlier repair usage and is not total account billing.
