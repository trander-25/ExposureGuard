> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# ExposureGuard AI

**See the exposure behind every token.**

Track: **Real World Assets**

Short description: Evidence-grounded RWA pre-trade intelligence combining CoinMarketCap identity relationships, deterministic exposure calculations and DeepSeek Flash analysis.

## Problem, audience and differentiation

Different wrappers can reference the same stock. Different stocks can share one token issuer. ETF holdings add indirect exposure. Token counts therefore conceal some dependencies.

For people comparing tokenized stocks, straightforward ETFs and gold-linked tokens, ExposureGuard AI asks: what new exposure would this transaction create, and what existing exposure would it increase?

Traditional look-through tools already exist. Our contribution combines token/reference/issuer identity resolution, hypothetical pre-trade comparisons and inspectable AI explanations. No interviews, adoption or willingness-to-pay claims are made.

## Implemented workflow

Search a curated six-asset, ten-reviewed-wrapper catalog; add/edit/remove USD or individually quoted quantity positions; persist them locally; compare adding capital or replacing a position. Inspect token, underlying, issuer and reference-category allocations, counts, known HHI, partial SPY contributions and unknown data. Select nodes in the relationship map. Request a guided DeepSeek report with calculation/source citations, actual execution records and optional bounded read-only tools. Export the deterministic report as JSON.

The golden example contains $3,000 NVDAx, $2,000 TSLAx and $5,000 PAXG. Adding $2,000 NVDAon changes NVIDIA **30% → 41.67%, +11.67 pp**, reference count **3 → 3** and issuer count **2 → 3**. Existing Backed allocation moves **50% → 41.67%**. A new issuer does not imply a new underlying or lower overall risk.

The original ETF/replacement example is preserved.

## Actual APIs and evidence

- CMC GET /v5/real-world-assets/map: verified stable reference IDs.
- CMC GET /v5/real-world-assets/quotes/latest: actual token, issuer, individual quote and underlying relationships.
- DeepSeek POST /chat/completions: deepseek-flash only, non-thinking JSON output and optional native read-only function planning.

Both CMC endpoints are documented Basic-compatible; the current account tier was not queried. Initial map/quotes reported 0/1 credits, and targeted Tesla verification reported 1. Successful real requests, source fields, response times and code are in evidence/ and scripts/. DeepSeek's first smoke used 143 tokens; a later genuine investigation report recorded 8,767 final-completion tokens, excluding its planner call. Account-wide billing is not inferred from these figures.

CMC makes the shared NVIDIA rwa_id and distinct issuer IDs available, allowing the core comparison to work without ticker-based inference. DeepSeek interprets actual calculated changes instead of acting as a generic chatbot.

## Reliability and grounding

All authoritative financial arithmetic runs in backend code for AI analysis. Strict JSON validation checks bounded output, metric existence, required calculation citations, snapshot ownership, relevance and prohibited numerical prose. Important numbers are rendered directly from metrics. A citation is not a proof of every semantic claim.

A baseline has at most two report attempts; optional investigation adds one planning round and at most four allowlisted read-only calls. Neither tool calls nor AI failures mutate a portfolio or execute a trade. Missing AI access displays unavailable and retains deterministic facts. Keys remain server-side. Private caches use anonymous session/snapshot scope.

## What integration needed care

CMC status codes were strings; some prices were null; derivative-style wrappers appeared under the same RWA. Payoff support therefore uses a reviewed ID allowlist. The used endpoints do not provide ETF constituents or verified blockchain dependencies. SPY uses a dated first-party partial snapshot.

DeepSeek's JSON mode does not enforce the application's citation-array contract. Early live oversized outputs were rejected; explicit schema limits and bounded repair improved reliability. A real browser check exposed an internal-listener Origin mismatch, which was fixed and tested. No authentication or CMC plan restriction was observed with the supplied keys.

## Architecture and verification

Existing Next.js App Router + React + strict TypeScript, Zod, Tailwind, Recharts and Lucide. Normalized CMC identities → deterministic valuation/exposure/simulation → request-owned evidence bundle → DeepSeek → validated report. LocalStorage holds positions. No database, wallet, extra backend or agent framework is required.

Automated domain, API, privacy/tool-boundary and browser checks plus production builds are documented in IMPLEMENTATION_STATUS.md and docs/VERIFICATION.md. Deployment configuration supports the monolithic app on Vercel or Render. Remote publication is not claimed.

## Limitations and future work

Six reference assets, ten reviewed wrappers, one partial SPY snapshot and no comprehensive legal, liquidity, default or correlation model. Quantity positions without a usable quote remain unvalued. Known HHI excludes unresolved amounts and is not a total risk score. Caches/limits are process-local. AI can still misinterpret otherwise valid evidence; users can inspect the facts. User demand is not validated.

Future work: complete licensed compositions, broader instrument verification, stronger distributed quotas, external validation and additional data sources. These are not current capabilities.

Repository: [PUBLIC_GITHUB_REPOSITORY_URL]

Working demo: [VERIFIED_DEPLOYMENT_URL]

Video: [PUBLISHED_DEMO_VIDEO_URL]

Required X post: [X_POST_URL]

## Final publication checklist

Publish the public repository and verified demo/video; insert real links; publish X with the DoraHacks link, video and #BuildwithCMC; paste its URL into the signed-in submission form. Select only Real World Assets.

Official deadline: **2026-12-09 23:59 UTC / 2026-12-10 06:59 Vietnam**. [Rules reviewed](https://coinmarketcap.com/api/resources/api-hackathon-2026-11/). The DoraHacks page was inaccessible to the automated reader; final form-specific requirements need signed-in verification. No ranking is claimed or guaranteed.
