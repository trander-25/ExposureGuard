# Hackathon readiness review

Reviewed on 9 December 2026 against the available source, Git history, real provider responses and executed checks. This is an engineering assessment, not an organizer decision or award prediction.

**Verdict: ready to demonstrate; submission remains incomplete until the owner supplies the public video and required X/DoraHacks entry.** The main workflow uses genuine CMC data and has a reproducible mathematical example. No wallet import, execution, full fund look-through or investment-safety assessment is claimed.

## Mandatory requirements

The [official event rules](https://coinmarketcap.com/api/resources/api-hackathon-2026-11/) require a public repository, working demo/recording, exact endpoints, real-call code and response, API feedback, one track and the required X post. The published deadline is 9 December 2026, 23:59 UTC (10 December, 06:59 Asia/Saigon). DoraHacks automated access encountered human verification; portal-only requirements and any separate track weights remain unverified.

| Requirement | Status | Evidence or remaining action |
|---|---|---|
| Public source | PASS | GitHub API confirmed [ExposureGuard](https://github.com/trander-25/ExposureGuard) public and accessible |
| Working deployed product | PASS | [Primary app](https://exposure-guard-tranders-projects.vercel.app), [public verification](../evidence/deployment/public-verification.json) |
| Exact CMC endpoint list | PASS | GET `/v5/real-world-assets/map`, GET `/v5/real-world-assets/quotes/latest` |
| Real API-call code and sanitized response | PASS | [Transport](../src/lib/cmc/client.ts), [fresh authenticated evidence](../evidence/submission-api.json), [judge reproduction](API_INTEGRATION.md#judge-verification) |
| API feedback | PASS | [Observed benefits, problems and suggestions](API_FEEDBACK.md) |
| Track selected in the actual entry | UNVERIFIED | Real World Assets is recommended; owner must select it in DoraHacks |
| Publicly accessible uploaded video | FAIL | Local 62.44-second silent recording exists; no verified uploaded video URL |
| Required X post with entry, video and hashtag | FAIL | Draft prepared; no verified published post URL |
| X URL pasted into DoraHacks | UNVERIFIED | Owner action after posting |
| Submission accepted by the portal | UNVERIFIED | No submission confirmation is claimed |

The existing repository and deployment publication were explicitly authorized. No social post, video upload or competition entry was published during this review.

## Product and integration findings

The target user compares tokenized stocks, gold or fund references before adding capital. Saved quantities are valued with individual token quotes. Underlying, issuer and asset-class views answer separate concentration questions. Previewing an investment preserves holdings; additional AI interpretation uses the same server-reconstructed snapshot and validated calculated facts. CMC provides the reference IDs, wrapper/issuer relationships and quotes. Removing verified CMC access prevents current discovery, valuation and source-grounded interpretation.

Runtime data does not import test fixtures or use example market prices. Initial allocation amounts are deliberately hypothetical; identities and prices come from actual CMC responses. The limited dated SPY constituent research is explicitly incomplete and does not make the primary fund-reference view a full look-through model. Unknown prices, units, issuers and coverage remain qualified. Fixed mathematical test cases are test evidence, not a market feed.

The server accepts only the official CMC host and two approved endpoints. Authentication uses a server-only header. Responses pass status/schema validation, normalization and bounded batching. Eight-second upstream timeouts, bounded transient retries, deduplication, cooldown and a process-local hourly budget limit work. Maps cache for 24 hours; quote responses for 60 seconds. A failed refresh can retain only a genuine, still-valid snapshot with its original timestamps; expired or absent quotes fail closed. The UI exposes source-response age and delayed updates rather than labeling all shared responses as stale.

## Problems found and fixed

| Finding | Resolution |
|---|---|
| “Cached” described transport state and confused it with data age | Healthy status now reads “Just updated” or minutes since the actual CMC response; delayed/unavailable states remain visible |
| Five-minute quotes did not match the desired cadence | Quotes now refresh after 60 seconds; visible pages refresh automatically and recheck on return |
| Fixed timer could run just before the server cache expired | Next refresh is scheduled after the previous request completes; actual newer timestamp verified after about one minute |
| Faster refresh would evict AI snapshots too early | Bounded retention increased to 16, covering the existing fifteen-minute validity window |
| Returning sessions could select another NVIDIA wrapper | README and recording script explicitly select NVDAB and reset before the example |
| Default example did not name equal largest exposures | Deterministic insight names the actual Gold/NVIDIA tie; near-equal rounded values are not called ties |
| First backend startup could look like a stalled page | Accessible waiting message, activity indicator, automatic continuation and at most three startup attempts; persistent failures retain manual retry |
| GitHub CI failed while local evidence verification passed | Canonical LF hashing fixes Windows/Linux checkout differences; original JSON values and historical evidence remain unchanged |
| Security pattern scan flagged a deliberate synthetic test string | Excluded that exact low-entropy marker only from pattern matching; exact configured-secret checks still inspect every byte |
| Submission prose and verification instructions lacked detail | Expanded README, actual API evidence, integration guide, feedback, submission form text and this review |

## Executed checks

| Check | Result |
|---|---|
| Unit/integration suite | 151 passed across 12 files |
| TypeScript, ESLint, Prettier | Passed |
| Production build | Passed, including generated routes and API proxy |
| Fresh installation | `npm ci`: 524 packages installed, zero npm-reported vulnerabilities; 151 tests passed |
| Isolated build | Passed outside the repository with separate dependencies and no `.env`, `.env.local` or `.env.deploy.local` |
| Evidence validation | Passed schemas, relationships and canonical sanitized-file hashes |
| Local UI verification | All 26 desktop/mobile cases passed after the final startup changes (59.1 seconds) |
| Actual minute refresh | Newer CMC response received after about one minute; saved quantities unchanged |
| Startup recovery | Deliberately interrupted two browser connections, then continued to the real backend; desktop and 320px mobile recovered automatically |
| Real direct CMC calls | Map HTTP 200 in 1,007ms, zero credits; quotes HTTP 200 in 766ms, one credit; actual timestamps/parameters/selected fields saved |
| Source/build/history scan | Final pre-publication scan passed 462 artifacts and all 10 pre-release commits; four local HTML/API responses also passed |
| Published release | Both services live on `df67024`; GitHub CI, all 26 public browser cases, the actual minute-refresh case and seven deployment checks passed |

The connection-failure check is deliberate network fault injection, not an observed CMC outage. It fabricates no market response. Live checks consume the configured accounts' ordinary API usage; no paid plan or capacity upgrade was enabled.

### Public release verification

Application commit: [`df67024`](https://github.com/trander-25/ExposureGuard/commit/df67024306229fa0eb644e198b2bdb7768518a34). The [actual GitHub Actions run](https://github.com/trander-25/ExposureGuard/actions/runs/48349636942) completed successfully, including the previously failing evidence verifier and production build.

Vercel deployment `dpl_DNmdLTUD7Rhr2DoSS5R2KXgbUhqW` reached READY; Render deployment `dep-dcco3mp42hec73espgsg` reached live on the same source commit. Render's deployed quote TTL was verified as 60 seconds. Both deployments were triggered automatically by the authorized main-branch push.

The public regression suite passed **26/26 in 1.5 minutes**. The separate public minute-refresh case passed in about one minute, receiving a newer genuine CMC response while preserving stored quantities. The seven-check deployment verifier passed with actual CMC and DeepSeek, exact-origin allowed/denied preflights, secure session cookies, all public routes, mobile overflow and public credential-absence checks. [Executed public evidence](../evidence/deployment/public-verification.json) · [Updated desktop/mobile captures](screenshots/deployment/).

These results verify the application commit above. A subsequent documentation/evidence-only commit records the findings without changing application behavior. A clean temporary installation was retained after automatic approval review blocked its optional deletion; it is outside the repository and contains no private environment files.

## Security review scope

No configured CMC, DeepSeek, Render or Vercel credential was found in the inspected source, browser assets, response bodies or available Git snapshots. Recognizable provider-token, database-credential URI and private-key patterns were also checked. Private environment files are ignored; `.env.example` contains no credentials. Public AI responses and cookie/CORS behavior are covered by the deployment verifier. No history rewrite or force push was performed.

This is a bounded scan, not proof that every possible password or wallet seed can be detected. No wallet seed, database integration or private user-record store was found in the reviewed product. Standard public Git author metadata remains in history. A synthetic `sk-` plus repeated-character rejection fixture is intentionally retained; it is not a provider credential. No credential rotation was triggered by the findings.

## Contributions supported by history

The earliest available commit is `8fbc8c9` (9 December 2026), already containing the CMC integration and exposure engine. Later work includes grounded DeepSeek (`d14bc0e`), real-only behavior (`b160313`), guided use (`a831348`), UI refinement (`0cdcde1`, `d6a067e`), real-token coverage (`c6ace7b`), the full quantity workspace and split deployment (`60f24ce`), and deployment documentation/controls (`6624d6f`, `3cbf07f`). This release adds freshness, startup recovery and readiness corrections. No prior non-CMC product or invented development history is asserted.

## Basic-tier continuity after the deadline

The [RWA reference](https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets/) documents both implemented endpoints on Basic and above. No premium historical or market-pair endpoint is required. Actual calls succeeded with the configured key; the current account plan label, an actual downgrade and post-deadline account status have not been verified.

The RWA quote endpoint publishes a 60-second update cadence. Polling faster cannot promise newer prices. The [Basic allowance](https://coinmarketcap.com/api/pricing/) is 15,000 monthly credits. A one-credit quote batch each minute is about 60 credits per active hour, or roughly 250 active hours before other usage/retries. Hidden pages pause polling. Multiple processes/restarts do not share budgets; production scale needs a shared quota/cache. Free hosting can sleep, and provider quota exhaustion can interrupt the demo. The startup wait improves recovery without claiming uptime. No synthetic fallback or always-live guarantee is offered.

## Estimated judging assessment

These estimates apply the organizer's published 30/25/20/15/10 rubric, not an unpublished track-specific formula. Expect substantial uncertainty (roughly ±8 overall); unmet entry requirements remain gates regardless of product score.

| Criterion | Estimate | Evidence / weakness | Priority |
|---|---:|---|---|
| Does it work | 26/30 | Real-provider core, reproducible calculations and responsive checks; free-host startup and provider dependency remain | High: verify deployed release and record the working example |
| Usefulness | 19/25 | Concrete shared-exposure decision; manual portfolio entry and no independent first-user study | Medium: user validation after submission |
| Interesting API use | 16/20 | Canonical reference/issuer joins plus token valuation ground the simulator and AI; no complete fund constituents or broader risk model | Medium: show the actual identity relationship in the video |
| Code/documentation | 12/15 | Typed validation, 151 tests, passing GitHub CI, bounded requests, reproducible evidence and docs; process-local quotas and limited browser matrix | Medium: preserve CI and add shared quotas before scaling |
| Presentation | 5/10 | Working app, screenshots, README and narration; public video/social/entry links still missing | Highest: finish required submission assets |
| Total | **78/100** | Engineering estimate, not an official score or eligibility decision | Finish the entry before optional features |

## Changed files

Product: `src/components/{app-shell,market-provider,data-documentation,workspace}.tsx`, `src/components/portfolio/holdings.tsx`, `src/app/globals.css`, `src/lib/cmc/{freshness,service,snapshots}.ts`, `src/lib/exposure/insight.ts`.

Verification/configuration: `tests/e2e/market-freshness.spec.ts`, `tests/unit/{market-freshness,catalog-snapshots,release-exposure}.test.ts`, `scripts/{capture-cmc-evidence.mjs,verify-evidence.ts,secret-scan.ts,deploy-render.mjs}`, `.env.example`, `render.yaml`, `evidence/{submission-api,integrity}.json`, and genuine startup screenshots in `docs/screenshots/freshness/`.

Documentation: `README.md`, `docs/{API_FEEDBACK,API_INTEGRATION,ARCHITECTURE,DEPLOYMENT,DEMO_SCRIPT,HACKATHON-SUBMISSION,RELEASE-REPORT,HACKATHON-REVIEW}.md`. Updated public deployment evidence is identified separately below. Private local/deployed environment values are not committed.

## Remaining owner actions

1. Record/narrate the current release, upload the video publicly and verify it opens without login.
2. Create the DoraHacks entry, select **Real World Assets**, and paste the actual app/repository/video links and [prepared English form content](HACKATHON-SUBMISSION.md).
3. Publish the required X post with the actual DoraHacks entry and video URLs plus `#BuildwithCMC`; paste its actual URL into DoraHacks.
4. Submit before the published deadline, inspect portal-specific fields and verify acceptance.

The repository is prepared for submission review. The full competition entry cannot be called complete until those external deliverables are verified.
