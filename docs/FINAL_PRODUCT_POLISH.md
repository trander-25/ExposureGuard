> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# Final product polish

Historical presentation stage. The replacement light frontend and current verification are documented in [Frontend redesign](frontend-redesign.md).

Implemented and reviewed locally on 2026-12-09. The product opens directly into one English workspace, with the portfolio and proposed investment above the results. Public pages contain no hackathon, prototype, development-phase or judge instructions. Submission material remains in repository documentation.

## First visit and saved portfolios

After a genuine, validated CMC response, a new browser receives the editable **Starter portfolio**: NVIDIA xStock $3,000, Tesla xStock $2,000 and PAX Gold $5,000. NVDAon is preselected for a $2,000 investment. These are hypothetical inputs, not wallet balances or verified personal holdings. No result or AI explanation is preset.

The resolver uses only available, reviewed CMC token/asset/issuer relationships. If the preferred wrapper is missing, it selects an available wrapper sharing a held underlying asset. This fallback was checked with a subset of the actual current CMC catalog, without fabricating or intercepting a provider response.

Browser storage is read before initialization. Existing positions are never replaced automatically, including a deliberately saved empty array. Older saved positions without name metadata remain usable. Malformed saved content is retained until the user explicitly changes or resets it. No empty portfolio is written while waiting for the first CMC response; unavailable CMC data leaves a new browser uninitialized. Storage failures are disclosed. Positions and the subtle portfolio name persist after explicit changes; Undo restores both. A reset also clears an obsolete restoration warning.

## Product language and hierarchy

- **Portfolio**, **Add holding**, **Your next investment**, **Investment amount**, **Analyze investment**.
- **Asset exposure** and **Issuer exposure** show Before/After bars on the same percentage scale, with exact values and percentage-point changes.
- **Investment insights** contains What changed?, Why does it matter? and What remains unknown?. Complete findings, research and processing records remain secondary.
- **View details** and **Data sources** retain formulas, identifiers, dated ETF composition, graph, source fields and limitations.
- **Help** opens the English usage guide separately. No registration, wallet connection, tutorial or landing page is required.

The existing navy/teal identity is retained. IBM Plex Sans, Tailwind, Recharts and Lucide remain; the searchable token chooser composes MIT-licensed Radix Popover and cmdk. Typography and controls use centralized rem tokens: page 34px, main financial figure 36px, section 24px, component 18px, body/input 16px, label/button/table 15px and secondary/source text 14px. The narrow main figure remains 32px. No competing UI framework, decorative dashboard, neon effect or marketing hero was added.

## Actual verification

Production build on localhost:3001; installed headless Chrome through Playwright. No provider mocks, route fulfillment or response interception in these checks:

| Command | Passed | Scope |
|---|---:|---|
| `npm run verify:ux` | 12 | Automatic starter, immediate analysis, edits/reload, explicit empty persistence, actual quantity quote, Undo/name, old and malformed storage, changed investment, Help/copy, responsive/axe, no unsolicited AI |
| `npm run verify:commercial` | 12 | Computed typography, real token search/keyboard, actual fallback identities, consented real Flash pending/result/citations, no implicit AI rerun, sources, five widths/axe, zoom-equivalent reflow, partial ETF, genuine expired CMC rejection |
| `npm run verify:live` | 15 | Independent actual CMC identity check, actual Flash reports and bounded native tools, replacement/export, real quantity valuation, persistence, genuine missing-credential production processes |

Typecheck, ESLint, formatting, production build and recorded CMC identity/hash verification pass. Backend routes, CMC/DeepSeek clients, financial engine and evidence validation were preserved. The analyst instructions were tightened after an actual provider response exceeded the findings-array limit: both initial output and the bounded repair now request a compact report, rather than encouraging further splitting. Schema limits and citation validation remain unchanged; rejected output is never displayed as valid insights. The observed rejection is retained in `evidence/real-ai-schema-rejection.json`. No mocked suite was invoked as evidence for these real-provider checks. Historical isolated unit/regression fixtures remain confined to tests.

Reviewed screenshots cover desktop 1440×900, laptop 1280×800, tablet 768×1024 and mobile 390×844/320×844. The work columns stack below 1000px; no page-level horizontal overflow was found. Desktop/mobile and open token search pass the selected axe WCAG 2/2.1/2.2 tags. Search keyboard navigation, no-results dismissal and focus restoration work. A 720×450 CSS viewport at pixel density 2 checks the reflow equivalent of 200% zoom on a 1440×900 screen; browser toolbar zoom was not manually changed.

Impeccable's source scan found no regex findings in five changed UI files. Its rendered URL scan reports a nested-card warning at `div.segmented`, the transaction-mode selector inside the investment form. This control grouping was retained for its actual input purpose; no detector waiver or passing rendered-detector claim is made. The earlier marketing-oriented taste gate remains documented in VERIFICATION.md and has not been represented as passed.

Visual review found and fixed an obsolete saved-data warning remaining after successful reset, undersized source/footer text and a clipped holding amount at 320px. Narrow rows now give the amount its own full-width line; browser checks assert that the rendered value fits without shrinking type. Final screenshots include `final-starter-1440.png`, `final-workspace-*.png`, `final-results-*.png`, `commercial-ai-loading.png`, `commercial-ai-result.png`, `commercial-ai-evidence.png` and genuine missing-provider states. Evidence files record timestamps and actual provider responses: `evidence/product-usability-verification.json`, `evidence/commercial-ui-verification.json`, `evidence/commercial-ai-response.json` and `evidence/real-system-verification.json`.

## Practical limits

This is a verified local production build, not a public deployment or measured user study. Automated accessibility checks are not complete WCAG certification. Supported coverage remains six curated reference assets and ten reviewed wrappers. SPY uses a partial dated State Street snapshot; unresolved holdings stay unresolved. CMC and AI can become unavailable; missing CMC blocks analysis, while missing AI preserves the verified calculations. Quotas/caches are process-local. Model citation and numerical validation do not guarantee every interpretation. Existing recordings predate this final interface and are labeled accordingly.
