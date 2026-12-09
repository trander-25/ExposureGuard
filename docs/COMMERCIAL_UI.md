> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# Focused fintech workspace

Historical presentation stage. The replacement light frontend and current verification are documented in [Frontend redesign](frontend-redesign.md).

This records the preceding commercial refinement. The final first-visit behavior, public copy and updated verification are documented in [Final product polish](FINAL_PRODUCT_POLISH.md).

The primary experience is one workspace: existing holdings on the left, proposed transaction on the right, results below. The oversized introductory hero and always-visible tutorial were removed. The header contains Workspace and Data Sources; help remains secondary. No registration or wallet connection is required.

## Design and components

The coherent existing navy/teal identity and self-hosted IBM Plex Sans are retained, as permitted by the brief. Typography and spacing are centralized in src/app/design-system.css using rem and semantic tokens: 34px page heading, 36px principal value, 24px section headings, 18px component headings, 16px body/inputs, 15px labels/buttons/tables, 14px secondary copy and 14px source metadata. Values use tabular numerals. Page width is capped at 1280px; controls retain comfortable touch dimensions.

The searchable token chooser uses **Radix Popover 1.3.4 + cmdk 1.1.1**, both MIT licensed and compatible with React 19 according to their published peer dependencies. Keyboard focus, listbox navigation and dismissal use these primitives. The composition follows the source-owned Command/Popover approach documented by shadcn; the complete shadcn scaffold/theme was not installed. No official shadcn MCP tools were exposed in this environment, so the compatible primitives were installed directly. Existing Tailwind 4, Lucide icons and Recharts allocation views are retained; no competing UI/chart system was introduced.

References reviewed: [shadcn Command](https://ui.shadcn.com/docs/components/radix/command), [shadcn Popover](https://ui.shadcn.com/docs/components/radix/popover), [Radix Popover](https://www.radix-ui.com/primitives/docs/components/popover), [cmdk](https://github.com/dip/cmdk), [WCAG 2.2](https://www.w3.org/TR/WCAG22/). The user-provided Stripe/Linear/Wealthsimple/Vercel references informed hierarchy and restraint; no branding, assets or templates were copied or purchased.

Native accordions, inline status/Undo, native amount inputs and semantic tables remain appropriate to their tasks. No unnecessary dialogs, sheets, toasts or extra component framework were added.

## Analysis and AI

- Analyze exposure is the sole primary action. The finding and explanation come first, followed by relevant values, asset/issuer comparison and AI interpretation.
- Before/After labels accompany the same percentage scale and exact values. Percentage-point changes are named explicitly. Direction is neutral, not presented as good/bad performance.
- The default AI view has exactly What changed?, Why does it matter? and What remains unknown?. Complete findings, questions, tool traces and source fields remain expandable.
- Selecting Include an AI explanation explicitly authorizes one request when Analyze exposure is pressed. Deterministic results render immediately; AI has a separate real pending state. A one-shot request fingerprint prevents changes, refreshes or returning to earlier inputs from silently re-running AI.
- AI is optional, requires consent and has an explicit retry action when unavailable. The existing bounded server API, evidence validation and private cache are unchanged.
- Graphs, full issuer breakdown, HHI, allocation explorer, ETF example, evidence and methodology are retained under View detailed analysis & evidence. Data Sources expands the evidence directly.

No financial-engine or backend-route changes were made in this refinement. CMC and DeepSeek remain real, server-only integrations with no demo fallback.

## Actual production verification

All **11 commercial UI checks**, **15 real-system checks** and **8 product UX checks** passed with the production build and real providers. No provider response mocking or request interception was used. Typecheck, ESLint, formatting, evidence identity/hash verification and production build pass. npm install reported zero vulnerabilities; both new direct dependencies are MIT licensed.

Captured/reviewed states include initial workspace, sample holdings, token search/no results, proposed transaction, calculated results, real AI pending/result, expanded sources, mobile, partial ETF data and actual missing-credential error states. Widths: 1440×900, 1280×800, 768×1024, 390×844 and 320×844. Main body/input/label/button typography is asserted from computed styles. Desktop/mobile and open combobox states pass the selected Axe WCAG 2/2.1/2.2 tags, with keyboard search/dismissal/focus restoration tested.

The 200% check uses a 720×450 CSS viewport at deviceScaleFactor=2 for a 1440×900 physical image, matching the reflow and physical sizing of 200% browser zoom. This is a documented browser-layout equivalent, not a claim that Chrome toolbar zoom was manually changed. Genuine archived CMC data is checked against the current clock to prove expired catalogs/quantity quotes are rejected; it is not replayed as a live endpoint. Missing provider credentials are exercised in separate real production server processes, not represented as observed upstream outages.

Evidence: evidence/commercial-ui-verification.json, evidence/commercial-ai-response.json, evidence/real-system-verification.json and evidence/product-usability-verification.json. Screenshots: docs/screenshots/commercial-*.png and real-only-cmc-unavailable.png. Run npm run verify:commercial, npm run verify:live and npm run verify:ux against a production server on port 3001; live checks consume provider requests.

## Limits

Automated/browser checks do not establish complete WCAG certification or measured usability with real users. The five/ten/thirty/sixty-second targets remain design goals. This recorded build covered six curated assets and ten reviewed wrappers, with partial dated SPY holdings. Process-local quotas and possible provider/model unavailability remain technical limits. The submitted release and its public demo are linked in [the submission record](HACKATHON-SUBMISSION.md).
