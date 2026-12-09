> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# Judge ExposureGuard AI in 60 seconds.

1. Open the supplied deployed link, or run `npm ci` then `npm run dev` and open http://localhost:3000.
2. Review the automatically initialized **Starter portfolio** (or open **Edit → Reset portfolio** to restore it). These are hypothetical $3,000 NVDAx, $2,000 TSLAx and $5,000 PAXG positions.
3. Retain the default purchase, **NVDAon**, **$2,000** and click **Analyze impact**.
4. NVIDIA changes **30% → 41.67%, +11.67 pp**. Backed issuer allocation changes **50% → 41.67%**. Reference assets stay **3 → 3**; known issuers change **2 → 3**.
5. In **Investment insights**, review/check the provider disclosure and click **Generate insights**. Optional investigation enables one extra bounded native tool-planning request. Open a finding's evidence and trusted metrics; numbers come from backend calculations, not model arithmetic.
6. Open the insight processing record, then Data sources → Relationships. Select Backed Assets to see both NVIDIA and Tesla connections.
7. Inspect CMC timestamps and stable IDs in **Data sources**.

The secondary **Load ETF portfolio** button preserves the ETF-overlap demonstration. It uses a partial SPY snapshot dated 2026-12-07: NVIDIA 5.07%, undisclosed residual 64.21%, two named unmapped constituents. Adding $2,000 NVDAon changes NVIDIA 42.028% → 51.69%; replacing $2,000 NVDAx preserves it while Ondo goes 40% → 60%.

AI failure leaves the deterministic analysis available when real CMC data is present and displays an explicit unavailable state. CMC failure blocks analysis and returns HTTP 503. No demo catalog is substituted. See REAL_DATA_VERIFICATION.md for fifteen checks using actual providers and production browsers without request interception.
