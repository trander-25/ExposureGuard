> Historical rebuild report. Current coverage, automatic insights and scrolling are documented in [product polish](product-polish.md).

# Bright investment-impact workspace

## Direction and recovery

The replacement is an English, light-only investment calculator. At 1280×720 the user sees a compact portfolio and purchase form on the left, and the answer with before/after figures on the right. The signature interaction is changing a proposed investment while the adjacent exposure comparison updates in place. No dashboard tiles, ticker feed, marketing hero or desktop auto-scroll.

Recoverable starting point: commit `0cdcde1`, branch `backup/frontend-before-bright-rebuild`. No destructive Git operations. Existing portfolio storage keys, CMC transport, deterministic engine, simulation, DeepSeek backend and evidence validation remain authoritative.

## Research reviewed before replacement UI code

All supplied links were opened through web research. Rendered reference screenshots and access results are in `docs/screenshots/references/`. They document actual reference pages, not ExposureGuard screens or copied assets.

| Reference | Observation and decision |
|---|---|
| [Untitled application UI](https://www.untitledui.com/react/application-ui), [introduction](https://www.untitledui.com/react/docs/introduction) | Rendered application index inspected. White surfaces, clear hierarchy and standard table/form patterns inform compact holdings and fields. Visual reference only; no paid templates or proprietary assets copied. |
| [shadcn Blocks](https://ui.shadcn.com/blocks), [components](https://ui.shadcn.com/docs/components) | Rendered block preview inspected. Reuse the component language, not its multi-purpose dashboard/sidebar. Official registry components form the primary system. |
| [shadcn charts](https://ui.shadcn.com/charts), [horizontal/multiple bars](https://ui.shadcn.com/charts/bar) | Rendered chart page inspected, including embedded previews. Combine horizontal layout and two series for Before/After. Expose exact text and a table alternative; use a fixed percentage domain. |
| [shadcn MCP](https://ui.shadcn.com/docs/mcp) | Documentation reviewed. No shadcn MCP tools are exposed here; use its official CLI/registry instead. |
| [Tremor blocks](https://blocks.tremor.so/blocks), [BarChart](https://www.tremor.so/docs/visualizations/bar-chart), [BarList](https://www.tremor.so/docs/visualizations/barlist) | Documentation and actual rendered chart/list examples reviewed. Use labels aligned with values and concise chart framing. Keep Recharts/shadcn as the sole chart implementation; do not install a competing UI system. |
| [Portfolio Charts](https://portfoliocharts.com/), [instructions](https://portfoliocharts.com/user-guide/instructions/) | Site content and rendered instructions reviewed. Familiar assets should lead; wrappers and issuers remain visible secondary context. Editable starting allocations make exploration immediate. |
| [IBKR Risk Navigator](https://www.interactivebrokers.com/en/trading/risk-navigator.php) | Attempted both web and Chrome. Web extraction exposed cookie-policy content; Chrome returned ERR_CONNECTION_REFUSED. No claim to inspecting its actual application or borrowing its layout. |
| [NN/G complex applications](https://www.nngroup.com/articles/usability-heuristics-complex-applications/), [system status](https://www.nngroup.com/articles/visibility-system-status/), [scrolling](https://www.nngroup.com/articles/scrolling-and-attention/) | Article content reviewed through web research. Keep input/output adjacent, make pending/current/error states explicit, retain user control and avoid placing the answer below a long report. These inform design, not claims of measured ExposureGuard usability. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) | Reference material reviewed. Verify actual contrast, semantics, focus, reflow and viewport bounds; inspect new screenshots rather than approving snapshots automatically. |

## Design decisions

- Canvas `#F4F7FC`, white surfaces, ink `#14213D`, secondary `#475569`, blue action `#2563EB`, hover `#1D4ED8`, border `#DFE6EF`. Stable categorical blue, emerald, amber and violet distinguish assets; they do not imply performance. Before slate, After blue throughout.
- Inter for all interface text and numbers, with tabular figures. Rem scale: page 32px, sections 20px, portfolio 36px, result figures 30px, body/input 16px, table/button 15px, secondary 14px. Small 12–13px text is confined to metadata.
- Desktop: 56px header; short title; 38% input column, 62% result column and 24px gap within 1440px. Three 56–60px holdings rows, one allocation strip, a two-field purchase form and one primary action. Additional holdings use portfolio management. Optional details may scroll normally.
- One primary component foundation: official shadcn Radix-based Button, Table, Input, Label, Tabs, Dialog, Sheet, Popover, Command, Skeleton, Alert, Tooltip and Chart. Amount inputs compose Input with a currency prefix; no separate form framework is needed for this small validated form. MIT attribution retained. Inter uses the SIL Open Font License.
- Familiar names lead: NVIDIA; token symbol and issuer follow. Search groups wrappers by actual underlying asset. Existing CMC identifiers are not visible in primary controls.
- The main result is a qualitative finding derived from `simulateTrade`, then asset share, issuer count and portfolio value. Asset/issuer tabs share one comparison area. No duplicate donut.
- Computed previews run locally through the existing engine. AI runs only after explicit consent/submission, stays separate from deterministic output, and is invalidated/cancelled on input changes. Sources and advanced capabilities move to a keyboard-accessible sheet.
- Mobile stacks normally. Editing happens in an accessible management dialog; controls stay comfortably sized. No forced page-height lock or mobile nested scrolling workspace.

## New frontend architecture

The old 900-line presentation workspace, dark CSS layers, vertically appended comparison, analyst panel, graph/explorer and inline evidence presentation were replaced. No old stylesheet is imported. The replacement is:

- `use-investment-workspace.ts`: real catalog lifecycle, original portfolio persistence, original valuation/simulation, reversible edits and explicit submission authorization.
- `portfolio-card.tsx`: three-row familiar-asset preview; management dialog for all holdings and quantity/USD entry.
- `investment-form.tsx`: searchable grouped token choice and amount; optional switching and explicit DeepSeek consent.
- `impact-panel.tsx`: dynamic answer, trusted figures and one asset/issuer comparison area.
- `investment-insights.tsx`: separate pending/result/failure state, request cancellation and whole validated statements within the default sentence budget. Complete findings, research, citations and processing remain in its sheet.
- `supporting-evidence.tsx`: CMC fields, dated SPY source, relationships, allocation/contributions, HHI, methodology and JSON export.
- `globals.css`: the sole application style foundation. `use-portfolio.ts`, `starter.ts`, server routes, transport clients, engine, simulation and validation are unchanged from the recoverable baseline.

The official CLI installed shadcn 4.24.1 registry source. Component-local imports were normalized to `@/lib/utils`; source-owned Button sizing enforces 44px targets even when a Radix trigger changes its data-slot. No component MCP service was available. MIT attribution is retained at `licenses/shadcn-ui-LICENSE.txt`; Inter's SIL OFL is at `licenses/Inter-OFL.txt`. Radix, cmdk, Recharts and Lucide are existing/open-source dependencies. Untitled and Tremor provided visual references; no paid source or competing UI package was added.

## Actual browser and provider verification

On the local production build, **30 frontend checks passed** (`npm run verify:frontend`) and **14 Playwright E2E checks passed** (`PLAYWRIGHT_BASE_URL=http://localhost:3001 npm run test:e2e`). The browser suites now use actual CMC-backed application responses, with no request interception or mocked provider responses. The full verifier also makes actual DeepSeek calls. `verify:ux` runs the 24-check provider-backed path without generating AI; `verify:live` and `verify:commercial` are compatibility entry points for the full current verifier. Do not run all aliases expecting independent coverage: they repeat the same checks and consume provider usage.

Verified viewports: 1440×900, 1366×768, 1280×720, 768×1024, 390×844 and 320×844. Desktop bounding boxes assert the purpose, portfolio, selector, amount, full primary button, main finding and key metrics are visible together. Selecting the optional AI consent still leaves the button visible at 1280×720. Desktop analysis keeps scrollY at zero. Mobile stacks and reveals the answer after explicit submission; normal scrolling remains available.

Actual tests cover first-visit initialization, grouped search/keyboard/no results, immediate previews, stale insight invalidation, saved edits and intentionally empty portfolios, quantity valuation at a real individual CMC quote, Undo/name restoration, older and malformed storage, twelve holdings with a compact preview, asset/issuer tabs, exact tables, relationships, export, partial ETF coverage and both missing-provider configurations. The CMC error case uses a genuinely unconfigured production server and returns 503 without writing a starter. The DeepSeek error case preserves deterministic output, offers retry and keeps its technical reason in details. No fabricated quote, response replay or canned AI report was used.

Two real AI scenarios validate: the NVIDIA wrapper investment and Apple through an existing issuer. Changing inputs during another actual pending request aborts that browser request and prevents its result replacing the newer preview. Cancellation does not claim to refund or stop provider work already accepted by the server. The final run executed four actual read-only tools. Native-tool investigation remains bounded to four calls; an observed unavailable planner correctly continued with validated deterministic evidence. This genuine fallback is retained at `evidence/bright-frontend-native-unavailable.json`, rather than being reported as successful tool execution.

Desktop/mobile charts, open search, management dialog, sources sheet, missing-data page, guide and actual AI report pass the selected axe WCAG 2/2.1/2.2 tags. Keyboard checks cover navigation, Escape, focus return and the 44px management target. A 640×360 CSS viewport at pixel density 2 verifies the reflow equivalent of 200% zoom on a 1280×720 display; toolbar zoom was not manually changed. No full accessibility certification or measured first-time-user study is claimed.

Production build, TypeScript, ESLint, formatting and recorded CMC identity/hash checks pass. Source/build/public-response/Git credential scanning is performed before the final commit. Both provider credentials remain server-only in ignored `.env`.

## Screenshot review and fixes

Screenshots were inspected, not automatically approved or used to overwrite a visual baseline. The first draft pushed the action below 720px; the input area was consolidated and actions moved alongside the total. Review also fixed a wrapping mobile header, a missing icon-only accessible name, chart/definition-list semantics, a 36px trigger target, the Gold identity contrast and an unnecessary empty-state icon. Tooltips now name Before/After; the ordinary screenshot moves the pointer away from the chart rather than hiding a malfunction.

The final rendered Impeccable scan retains only its generic Inter-font warning. Inter is explicitly requested for this operating interface, so it remains; no detector waiver or wholly clean detector claim is made. The prior marketing-layout taste gate is historical and is not represented as a passing product-app acceptance gate.

| Screen | Before | After |
|---|---|---|
| Desktop | [Dark workspace](screenshots/redesign-before-desktop.png) | [Bright first visit](screenshots/bright-initial-1440.png) |
| Laptop result | [Previous report](screenshots/redesign-before-result.png) | [1280×720 split result](screenshots/bright-result-1280.png) |
| Mobile | [Previous opening](screenshots/redesign-before-mobile.png) | [Current result](screenshots/bright-result-390.png) |

Additional captures: `bright-initial-*.png`, `bright-result-*.png`, `bright-token-search.png`, `bright-evidence-sheet.png`, `bright-partial-etf.png`, `bright-ai-loading.png`, `bright-ai-success.png`, `bright-ai-unavailable.png`, `bright-cmc-unavailable.png` and `bright-zoom-200.png`. Evidence is in `evidence/bright-frontend-verification.json`, `bright-frontend-ai.json`, `bright-frontend-apple.json` and `bright-frontend-native-tools.json`.

## Remaining limits

The site is running locally, not publicly deployed. Actual upstream availability and AI interpretations are not guaranteed; validated fallback states remain necessary. Coverage remains six curated assets and ten reviewed wrappers, with dated partial SPY holdings. Rate limits/caches remain process-local. Existing recordings predate the redesign; updated capture scripts are available but no new narrated video or published URL is claimed. First-use comprehension targets remain design goals, not invented research outcomes.
