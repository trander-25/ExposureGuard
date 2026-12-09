> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# DeepSeek Exposure Analyst

The existing Next.js backend performs valuation, identity resolution and all financial calculations before contacting DeepSeek. Client-supplied exposure reports, prices, model names and arbitrary URLs are never accepted as authoritative input.

The replacement split workspace can include an explanation in Analyze impact after the user checks the explicit DeepSeek consent option. A request counter and exact scenario fingerprint authorize that one action only. Edits, background refreshes and returning to previous field values cannot silently repeat the request. Deterministic results appear first; the concise AI view uses whole validated statements within a four-sentence budget, with all findings/research/tools still accessible through secondary interactions. The server contract, model, budgets, citation validation and fallback remain unchanged.

The analyst route now requires real, nonempty CMC catalog provenance with response/retrieval times within fifteen minutes before accessing the model or cached reports. Failed CMC access returns 503; no identity fixture is substituted and no AI request is started. The frontend follows the same real-only policy. See REAL_DATA_VERIFICATION.md for the fifteen actual-provider production checks.

## Configuration and genuine verification

Server-only DEEPSEEK_API_KEY, DEEPSEEK_BASE_URL=https://api.deepseek.com and DEEPSEEK_MODEL=deepseek-flash. No alternate provider/model is permitted. POST /chat/completions uses thinking disabled, stream false, JSON Output and max_tokens 1800. Optional native tool planning uses max_tokens 550 and a 6.5-second timeout. Official references: [chat completions](https://api-docs.deepseek.com/api/create-chat-completion/), [JSON mode](https://api-docs.deepseek.com/guides/json_mode/), [non-thinking tools](https://api-docs.deepseek.com/guides/tool_calls/).

The initial actual smoke returned HTTP 200 / deepseek-flash with 106 prompt and 37 completion tokens. A subsequent genuine browser report and optional native tools succeeded; see evidence/ai-ui-live.json and evidence/ai-http-investigation.json. The latter records 8,039 prompt and 728 final-report completion tokens, excluding the separate planner call. These are response token counts, not a bill or cumulative account usage.

## Request-owned baseline

POST /api/analyst accepts only a validated portfolio (one to thirty positions), a bounded hypothetical trade, a guided objective, consent=true and optional investigate=true. Streamed JSON input is capped at 32 KiB. Unrelated objectives, proxy parameters and invalid trades are rejected before AI work.

The server fetches/reuses a fixed six-asset CMC batch, revalues quantity positions from individual quotes, computes immutable before/after snapshots, derives metrics and builds source/calculation evidence. The model receives only the relevant anonymous hypothetical inputs, public token identities and calculations. Client position names, wallet addresses, account identities and credentials are not sent.

Five guided objectives cover trade-offs, underlying overlap, issuer dependence, token/reference differences and missing data. This is not an unrestricted chat endpoint.

## Grounding contract

- Every numerical display resolves a server-created metric ID. Natural-language output contains no literal digits, currency or percent values.
- Strict JSON schema bounds summary, findings, trade-offs, gaps, research questions and limitations. Each block has at most four metrics and six evidence IDs.
- Every metric must exist; its calculation evidence must be cited. Evidence must belong to the current snapshot and be associated with the cited metric. Finding dimension must match its metrics; HHI discussion requires an HHI citation.
- Unknown IDs, malformed/empty/truncated JSON, unrelated citations, obvious unsupported advice and secret-like output are rejected. At most one repair is attempted. Raw reasoning_content is discarded and never returned.
- Citation validity establishes lineage and relevance; it does not prove all semantic claims. Users can inspect both the metric and its sources.

If validation or DeepSeek fails, ai.state is unavailable, report is null, and trusted backend facts plus the existing deterministic comparison remain available. No fixture is presented as a generated report.

## Optional bounded tool investigation

One native Flash planning round may request at most four calls from eight read-only tools: get_portfolio_snapshot, resolve_rwa_token, get_exposure_breakdown, simulate_transaction, compare_exposure_snapshots, get_related_tokens, get_issuer_details and get_evidence.

Each tool has strict Zod arguments, request-local snapshot scope and a 6,000-character output cap. Token/issuer lookups are limited to the owned scenario; related wrappers are bounded to an already relevant RWA. simulate_transaction only replays the user's approved hypothetical proposal; it never changes funding or executes a transaction. get_issuer_details returns CMC identity relationships, not a new issuer-endpoint request or legal diligence.

There is no shell, filesystem, arbitrary URL, wallet, database admin, secret or cross-session capability. Tool results are returned through native assistant/tool messages. The final JSON phase cannot issue another tool round. A failed optional investigation falls back to the baseline. Actual completed operations and timestamps populate the execution record; no artificial progress sequence is played.

## Reliability, privacy and cost bounds

The entire AI phase has a 28-second budget. A baseline has at most two report attempts; investigation adds one bounded planner request, not an unbounded agent loop. Context is capped at 42,000 characters, or 45,000 including investigation messages. No slider or amount edit generates AI work automatically.

Generated reports cache for ten minutes under opaque HttpOnly/SameSite=Strict anonymous session + snapshot + model + version + objective + investigation mode. At most 100 reports and 400 quota buckets are retained per process. Limits are 8 generations/session/hour, 12/IP/hour and 30/process/hour; failed generations also count. Concurrent identical work deduplicates. Response headers are private,no-store and Vary: Cookie. Cache eviction cannot evict the separate global budget.

Origin checks use the actual incoming Host/protocol to handle local 0.0.0.0 binds and reverse proxies, plus explicit APP_ORIGINS when needed. Foreign origins are rejected. The intended frontend/API deployment is same-origin; no wildcard CORS proxy is exposed. Quotas and sessions are in-process and do not provide distributed enforcement across serverless cold starts.

## Actual issues encountered

Early live responses exceeded the citation-array schema. They were rejected rather than displayed. The runtime prompt and bounded repair now specify the exact array limits. A real browser check also exposed an internal-listener/browser-Origin mismatch; the Host-aware origin check and regression test fixed it. These are implementation findings, not fabricated provider outages. Authentication, timeout and rate-limit failure tests use synthetic transports; the supplied key authenticated successfully.
