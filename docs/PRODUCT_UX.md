> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# Guided product experience

The user chose English for international users. The established navy/teal visual system is retained. The interface now explains the product before asking for input and follows one task: holdings → proposed trade → comparison.

## Implemented

- Direct opening: understand the assets and issuers behind your token portfolio before a trade. A simpler two-token/one-stock illustration teaches the central overlap problem.
- Primary sample uses the NVIDIA/Tesla/gold scenario; manual entry is adjacent. The partial ETF example remains a secondary action.
- Three-step navigator reflects the actual state. A replayable glossary defines token, underlying asset, issuer and exposure. `/guide` provides an English step-by-step guide and six practical FAQs, opening separately so help does not discard the current comparison.
- Contextual field guidance explains total USD value versus token quantity. The trade preview describes the amount, destination and hypothetical portfolio total before comparison.
- Undo restores previous holdings after sample loads, additions, edits, removals and clearing.
- Results lead with plain-language asset mix, issuer mix and portfolio value. HHI/counts are expandable. The coverage message mentions partial SPY only when the scenario includes it.
- Changed trade inputs require Update comparison; the outdated AI panel is hidden. AI remains optional, with explicit consent and a clear Explain this comparison action. Deeper tool investigation is expandable.
- AI source fields, processing details and additional findings use progressive disclosure. Errors offer a recovery action before technical codes.
- Runtime real-only data policy, server-only keys, deterministic arithmetic and strict AI validation are preserved.

## Actual verification

`npm run verify:ux` passed **eight checks** on the production app using actual CMC data, no response mocking or request interception. It covers first use, help/glossary/guide, all Undo actions, transaction preview, state progression, updated-input handling, responsive widths 1440/1024/768/390/320, desktop/mobile Axe checks and zero automatic AI requests. The guide page also passed its Axe check. Evidence: `evidence/product-usability-verification.json` and `docs/screenshots/product-*.png`.

The updated production app also passed all **fifteen real-system checks** again, including two genuine DeepSeek reports and isolated missing-credential server configurations. See REAL_DATA_VERIFICATION.md. Typecheck, lint, formatting and production build pass. These are observed automated/browser checks, not a claim that a real-user comprehension study was conducted.

The guide was additionally inspected at 320/390/768/1440px with no overflow; mobile Axe returned no violations (evidence/product-guide-verification.json). The actual AI walkthrough was re-recorded with the new interface: 129.72 seconds, silent WebM and H.264 MP4, local and ignored by Git. It uses real CMC and DeepSeek requests.
