# ExposureGuard design system

Mode: Operate. Light-only investment-impact calculator for international users. The new brief replaces the preceding dark presentation; it is recoverable at branch `backup/frontend-before-bright-rebuild` / commit `0cdcde1`.

## Mechanism and first viewport

A proposed token investment is compared against existing underlying assets and token issuers. One input workspace on the left and one answer workspace on the right keep that relationship visible. Changing a validated investment updates the adjacent preview; explicitly submitting controls AI. At 1280×720, the three-position starter, token selector, amount, Analyze impact, main finding and key metrics share the viewport. Desktop submissions do not scroll. Mobile stacks and moves to the result after explicit submission.

## Tokens

Canvas #F4F7FC, white surface, ink #14213D, secondary #475569, primary #2563EB, hover #1D4ED8, tint #EFF6FF, border #DFE6EF. Stable asset colors: NVIDIA blue, Tesla violet, Gold amber, Apple emerald, Microsoft cyan. Categories are identities, not performance judgments. Before slate #8494AC; After blue #2563EB.

Inter, self-hosted under SIL OFL. Central rem scale in src/app/globals.css: page 32px, section 20px, main value 36px, result 30px, body and inputs 16px, buttons/table 15px, secondary labels 14px. 12–13px only for metadata. Tabular numerical figures. No decorative animation or dark-mode toggle.

Spacing follows 4/8px increments. Desktop page padding 32px, 24px column gap, 38/62 split, maximum width 1440px, 56px header. Inputs 48px and main action 46px. Shared Button defaults are at least 44px, including when Radix triggers change data-slot attributes. Rounded surfaces use 12px; controls 8px. All holdings render in a bounded native scroll area; the management dialog has its own bounded list. Large dollar values use a compact display with an exact-value tooltip.

## Component foundation

Official shadcn registry source, Radix and cmdk: Button, Table, Input, Label, Tabs, Dialog, Sheet, Popover, Command, Skeleton, Alert, Tooltip and Chart. Imports are normalized to @/lib/utils. Source-owned adjustments enforce local sizing/type. No competing UI framework, commercial template or copied product identity. Licenses are in licenses/.

Horizontal Recharts comparison composes the official shadcn horizontal/multiple bar patterns. Both series share a 0–100% domain, exact labels, names and an accessible exact-value table. No duplicate donut. Source details, calculations, relationships, category allocation and exports live in a sheet.

## Interaction and accessibility

Native validated amount fields, explicit labels, grouped searchable assets, keyboard tabs, Escape dismissal, focus restoration to the actual management trigger, real pending/unavailable states and normal page scrolling. Returning an old input value cannot revive old authorization. Browser cancellation prevents stale reports from replacing current previews. Analyze impact automatically requests insights with a short disclosure. Loading and failure states stay below deterministic figures; there are no AI opt-in or research-option controls. Default insights display whole validated statements with a four-sentence budget; full findings and qualifications stay in the details sheet.

First-use copy names tokenized stocks, funds and gold, describes overlap, and labels starter amounts as examples. Current verification: docs/product-polish.md. Original rebuild research: docs/frontend-redesign.md. This is not a claim of a user study or complete WCAG certification.
