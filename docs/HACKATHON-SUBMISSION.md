# Hackathon submission checklist

Track: **Real World Assets**. Product: **Exposure Guard — RWA Portfolio Exposure**.

Official organizer page: [Build with CMC API Hackathon, Round 2](https://coinmarketcap.com/api/resources/api-hackathon-2026-11/). Submission portal: [DoraHacks](https://dorahacks.io/hackathon/coinmarketcap-api-202611).

The organizer lists submission close as **9 December 2026, 23:59 UTC**, which is **10 December 2026, 06:59 in Asia/Saigon**. Check the live portal before submitting. Automated DoraHacks access encountered a human-verification page; no security check was bypassed and form-specific requirements remain for the owner to inspect.

## Readiness and remaining owner actions

| Deliverable | Local preparation | External/manual action |
|---|---|---|
| Working product | [Verified live Vercel frontend](https://exposure-guard-tranders-projects.vercel.app), [Render backend](https://exposure-guard-api.onrender.com/api/health) | Include the live app URL in the entry |
| Public source | [Published public GitHub repository](https://github.com/trander-25/ExposureGuard), complete English README, environment example and secret scanner | Include the repository URL |
| Demo | Actual screenshots, a 62.44-second silent recording and English narration script | Narrate/review if desired, upload and verify the actual video URL |
| Endpoint list | Exact map and quotes paths in README and Data & API | Include those two product endpoints in the submission |
| Actual API evidence | In-product limited excerpt and local selected-field evidence | Include limited relevant evidence; review licensing of archived research dumps before public redistribution |
| Feedback | API_FEEDBACK.md records observed benefits and limitations | Paste/link the actual feedback |
| Track | Real World Assets | Select it in DoraHacks |
| X/Twitter post | Draft below | Post using the actual DoraHacks and video URLs with #BuildwithCMC |
| X post URL | Not published | Paste the actual post URL into DoraHacks |
| Submission | Draft below | Review the portal, submit and verify acceptance |

The owner authorized and completed GitHub publication and the Vercel/Render deployments through the agent. The actual app and repository URLs above were verified. No social post, uploaded video or hackathon entry has been published; those remain separate owner actions.

## Judging priorities

The official organizer page assigns working product 30 points, usefulness 25, interesting API integration 20, code/documentation 15 and presentation 10. The demo should lead with the working gold/NVIDIA concentration example, then show CMC identity/provenance and editing/explorer behavior.

## Draft project description

Exposure Guard helps RWA investors see the assets and issuers behind their token portfolio before committing new capital. Different tokens can track the same underlying asset, so a larger token count does not necessarily mean broader exposure.

The app uses actual CoinMarketCap RWA identities, issuer relationships and individual token quotes to value saved quantities and calculate underlying, issuer and asset-class concentration. A local simulator compares a proposed investment without changing the holdings. Its deterministic insight explains when overlap increases even as the largest concentration decreases. Additional DeepSeek interpretation is grounded in the same verified calculations and never blocks the core product.

The initial hypothetical example holds 70% gold, 20% NVIDIA and 10% another equity across four real token identities. Adding $5,000 to another NVIDIA token takes NVIDIA to 46.67% while reducing the largest allocation from 70% to 46.67%. The UI keeps inputs and results together, retains unknown data, and exposes actual CMC evidence and methodology.

## Exact product endpoints

- GET `/v5/real-world-assets/map`.
- GET `/v5/real-world-assets/quotes/latest`.

Both are documented on Basic and above. The implementation does not depend on premium market-pair or historical endpoints. A real account downgrade has not been performed.

## Draft X post

Built Exposure Guard for #BuildwithCMC: see the asset and issuer concentration behind RWA tokens, and simulate an investment before committing capital.

DoraHacks: [insert the actual submitted project URL]

Demo video: [insert the actual uploaded video URL]

The bracketed text is a drafting instruction, not a published URL. Replace it before posting, then submit the resulting X post URL in DoraHacks.

## Known qualifications to disclose

- Initial amounts are hypothetical allocations; token identities and market quotes are real.
- Primary ETF grouping is by the reference fund, without complete constituent look-through.
- The two pinned Circle/NVIDIA bStocks identities were reviewed against official issuer documentation; other unreviewed instruments remain unresolved.
- Concentration is not an overall risk, safety or suitability assessment.
- Cache and rate limits are per process. Basic endpoint availability is documented; the owner must retain valid account access.
- No wireframe image was attached, so direct image comparison is unverified.
- App, backend and public repository URLs are verified. Uploaded video, X post and DoraHacks entry URLs remain owner actions until verified.
