---
name: Exposure Guard
description: A bright financial workspace for understanding asset and issuer exposure.
colors:
  primary: "#2563eb"
  primary-hover: "#1d4ed8"
  primary-tint: "#eff6ff"
  selected-location: "#e9f0fd"
  canvas: "#f5f7fa"
  surface: "#ffffff"
  ink: "#172033"
  secondary-text: "#526176"
  reading-text: "#435168"
  border: "#e2e8f0"
  input-border: "#cbd5e1"
  divider: "#edf1f6"
  muted: "#f1f5f9"
  chart-track: "#f1f4f8"
  before: "#7b8799"
  gold: "#b18416"
  violet: "#7c3aed"
  emerald: "#128264"
  orange: "#cf5b36"
  cyan: "#0e7490"
  muted-violet: "#775f9c"
  chart-slate: "#667085"
  unresolved: "#718096"
  warning-text: "#92400e"
  warning-surface: "#fffbeb"
  warning-border: "#fde68a"
  destructive: "#b91c1c"
typography:
  headline:
    fontFamily: "Inter, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  metric:
    fontFamily: "Inter, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Inter, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  reading-title:
    fontFamily: "Inter, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  reading-body:
    fontFamily: "Inter, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.75
  input:
    fontFamily: "Inter, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "Inter, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: "Inter, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.45
  metadata:
    fontFamily: "Inter, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  chart-mark: "2px"
  sm: "4px"
  location: "5px"
  control: "6px"
  panel: "8px"
  xl: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  control-gap: "12px"
  md: "16px"
  panel-block: "18px"
  lg: "20px"
  xl: "24px"
  page: "32px"
  reading-gap: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  button-ghost:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.input}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
    height: "46px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "18px 20px"
  summary-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
    padding: "10px 16px"
  exposure-tab-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary-hover}"
    rounded: "{rounded.sm}"
    padding: "5px 12px"
  document-location-active:
    backgroundColor: "{colors.selected-location}"
    textColor: "{colors.primary-hover}"
    rounded: "{rounded.location}"
    padding: "8px 10px"
  token-combobox:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "7px 10px"
---

# Design System: Exposure Guard

## Overview

**Creative North Star: "Bright financial workspace"**

Exposure Guard uses a light financial interface where data carries the emphasis. White working surfaces sit on a cool neutral canvas; compact headings, tabular figures, thin dividers and a restrained blue action color make portfolio relationships easy to scan. English interface copy names the asset, issuer and action directly.

Operate mode governs Portfolio and Explore. Read mode gives Methodology and Data & API longer line height, a quieter reading surface and persistent section navigation. Both modes share typography, controls and palette. This records the established implementation and pinned direction in `PRODUCT.md` and `docs/RELEASE-DIRECTION.md`; there is no catalog world seed.

**Key Characteristics:**

- Light surfaces and subtle borders, with data carrying the strongest emphasis.
- Compact working density, tabular numbers and explicit labels.
- Blue actions and After comparisons; stable categorical chart colors.
- Responsive controls that remain usable in a shortened visual viewport.
- Actual CMC token logos and labeled financial data, without generated product imagery.

## Colors

The palette is cool and restrained, with categorical hues reserved for exposure identity. Frontmatter values are normative.

### Primary

- **Action Blue** (`primary`) marks primary actions, focus and After bars. **Deep Action Blue** (`primary-hover`) serves primary hover and selected text. **Blue Tint** (`primary-tint`) supplies quiet interactive emphasis; `selected-location` marks the active document section.

### Secondary

- **Exposure Gold, Violet, Emerald, Orange and Cyan**, with muted violet and slate, distinguish assets, issuers and classes. Gold uses `gold`; NVIDIA uses `primary`; Circle uses `violet`. Other named mappings and deterministic ID hashing live in `current-exposure.tsx`.
- **Before Slate** (`before`) supplies the comparison baseline. **Unresolved Slate** (`unresolved`) keeps unknown exposure visible.
- Warning text, surface and border distinguish missing coverage and unreviewed instruments. Destructive red identifies errors and unavailable market status. Fresh market status uses emerald; cached status uses an amber indicator.

### Neutral

- **Cool Canvas** (`canvas`) frames **White Surface** (`surface`) panels and fields.
- **Ink** (`ink`) anchors headings and values. **Secondary Text** (`secondary-text`) supports metadata; **Reading Text** (`reading-text`) supports explanatory prose.
- `border`, `input-border` and `divider` separate panels, fields and rows. `muted` and `chart-track` provide quiet tonal grouping.

**The Identity Rule.** Exposure colors identify a category; neither blue nor a falling concentration value establishes investment safety.

## Typography

**Display / Body Font:** Inter with sans-serif fallback, self-hosted through Fontsource at weights 400, 500 and 600. Font licensing remains in `licenses/`.

**Label / Mono Font:** Labels remain Inter. Formulas and source examples use `ui-monospace, monospace`.

**Character:** A single practical sans-serif keeps figures and prose consistent. Hierarchy comes from size, weight and spacing.

### Hierarchy

- **Headline:** the compact Portfolio heading uses the headline role on desktop and phone; the intermediate tablet range uses the larger base heading (28px).
- **Metric:** summary values use the metric role on desktop, reducing on phones (25px; 23px below 360px). The donut center has a separate responsive value size.
- **Title:** panels use the title role, reducing on phones (16px). Read-mode section titles reduce on phones (19px).
- **Body:** working surfaces use `body`; documentation uses `reading-body`, reducing on phones (14px) with its longer line height.
- **Input / Button / Label:** use the explicit frontmatter roles. Input text stays at 16px. Table and chart support copy uses 12–13px; metadata uses 11px, with selected compact phone metadata at 10px.

**The Exact Figure Rule.** Monetary values, percentages and comparisons use tabular figures. Compact monetary values retain accessible exact values through the financial-value tooltip. Nonzero percentages that round to zero retain a precision-bound label (for example, <0.1% at one decimal). Nonzero percentage-point changes below two-decimal display precision retain their direction and a <0.01 pp bound. Insight prose states a small increase or decrease when rounded endpoints match; unchanged is reserved for an actual zero difference.

## Layout

The working shell is centered with a maximum width (1440px). Desktop horizontal padding is the page spacing token, reducing at 1100px (24px) and at 699px (16px). Above 900px, equal workspace columns have a 16px gap: current exposure and holdings stack left; the simulator spans right. Four summary cards precede them. Desktop shell top padding is compact (18px).

At 900px and below, the workspace stacks current exposure, simulator, then holdings. At 699px and below, summary cards become two columns with a 10px gap, and simulation and holding-edit fields stack. Explorer becomes labeled cards below 901px, in two columns before becoming one on phones. Overflow belongs to bounded legends, holdings, tables and source blocks. Holdings use a visible native scrollbar with a bounded list (340px on desktop and phones).

The sticky product header has three responsive heights: above 900px (56px), 700–900px (64px), and through 699px (98px). Phone navigation occupies a second row. Anchor offsets and focus scroll margins account for the header plus space (16px).

Read-mode shells cap at 1280px. Desktop documentation uses a 200px navigation column, 40px gap and flexible white reading panel; through 1100px these become 170px and 24px. At 900px and below, section links become a native select in a sticky strip below the product header. Its section offset (62px) keeps the chooser visible when selected content enters view.

## Elevation & Depth

Working panels and summaries are flat, separated by borders and canvas tone. Source-owned shadcn controls retain small shadows. Selected exposure tabs have a small shadow (`0 1px 2px #17203312`). Popovers use the primitive medium shadow; dialogs and evidence sheets use the primitive large shadow. A modal backdrop dims the page with black at 50% opacity. Depth identifies interaction layers.

**The Surface Rule.** Keep working panels flat; reserve floating elevation for controls, dialogs and evidence surfaces.

Motion is limited to control states, floating-surface transitions and the pending indicator. Chart animation is disabled. Reduced-motion preference removes animation, transitions and smooth scrolling. Do not add decorative motion.

## Shapes

Panels, summaries and reading surfaces use the panel radius. Inputs, buttons, token logos and the combobox use the control radius. Tabs use the smaller radius; document locations use the intermediate location radius. Chart marks and bars use the chart-mark radius. Borders are thin (1px). The generic Card primitive retains the larger radius, while portfolio panels and metrics use their explicit compact treatment.

## Components

### Buttons

Compact and explicit. Primary buttons use blue and white; hover deepens the blue. Outline buttons use white, an input-strength border and a quiet shadow. Ghost buttons use a transparent resting surface and blue tint on hover. Shared buttons have a minimum height (44px); icon buttons reserve the corresponding width. The simulation action fills the form width with a disclosure underneath. Disabled controls reduce opacity and cannot activate. Small text actions and information triggers have separate compact sizing; a universal 44px target guarantee is not established.

### Cards / Containers

Summary cards pair a quiet label, large metric and supporting note. Panels use heading rows and explicit internal order. Their default frontmatter padding reduces through tablet (16px) and at the narrowest widths (14px below 360px). Documentation has a larger reading inset (28px 32px), then 24px, then 20px 16px on phones.

### Inputs / Fields

White fields use input-strength borders and the control radius. Native selects share the input height; the simulator currency field has a minimum height (48px) and a leading dollar sign. Labels sit above fields with a 6px gap. Numeric fields use native validation. Inline errors use destructive red.

The global keyboard-focus rule draws a blue outline (2px) with an offset (3px). Shared Button and Input primitives use their explicit blue border and ring. Token search transfers focus indication to a blue inset wrapper ring (2px), avoiding competing input outlines. The skip link becomes visible on focus.

### Navigation

Primary links use secondary text at rest and a blue underline plus blue text for the current page. Navigation remains visible on phones. The market-source status reports actual state opposite the brand.

Document links use a tinted active location and `aria-current="location"`, updating on scroll. Desktop section clicks update the hash and focus the target heading without a second scroll. The mobile native chooser updates the hash and scrolls while retaining chooser focus. Both account for the sticky header.

### Exposure and impact

Current exposure uses a non-animated donut and legend with names, percentages and dollar values. Radix tabs switch underlying asset, issuer and class. The selected tab is white with blue text on a muted track. Phone tabs fill available width; below 360px, donut and legend stack. A textual chart description and explicit legend values retain access to the allocation.

Impact uses four paired rows on the same 0–100% domain: Before Slate and After Blue. Exact percentages and percentage-point changes accompany the bars. A full comparison table remains in a disclosure. Deterministic insight follows the figures; additional AI interpretation stays below it with pending and unavailable states.

### Token picker and dialogs

The combobox wraps names, retains issuer context and has a minimum height (48px). Search matches asset, token and issuer, groups by underlying asset and paginates at 40 tokens. A disclosed option includes unreviewed instruments with explicit coverage labels.

With sufficient space, a portal popover follows trigger width, keeps viewport gutters (12px), and bounds height by available space and a cap (540px). On phones (visual viewport width at most 699px) or short viewports (height below 560px), search becomes a compact modal dialog. It centers within the visual viewport including its top offset, caps at 560px wide and 620px tall, and leaves vertical space (24px). Heading, search, pagination and disclosure remain outside the scrollable result area. Layout follows keyboard-induced viewport changes.

Radix manages modal focus, Escape dismissal and trigger focus restoration. The holding dialog explicitly restores focus to the edit/add trigger that opened it, falling back to Add asset if necessary. It bounds its scroll area, follows the visual viewport on phones and keeps errors beside fields.

### Asset identity and provenance

Token identity pairs a logo with name and issuer metadata. `token-logo.tsx` permits checked actual CMC CDN images for IDs 4705, 5176, 36992, 37005, 38093, 40213 and 40215. Absent or failed images use a neutral initial fallback. Logos are decorative because adjoining text names the token. Their source is `https://s2.coinmarketcap.com/static/img/coins/64x64/{id}.png`; no product imagery is generated. Official shadcn, Radix, cmdk, Recharts and Lucide foundations remain source-owned and locally styled, with licenses in `licenses/`.

## Do's and Don'ts

### Do:

- **Do** keep a light canvas, white working surfaces and explicit data labels.
- **Do** preserve shared color meanings, tabular numbers and exact monetary-value access.
- **Do** use sticky-header-aware offsets and the responsive native document chooser.
- **Do** keep token options and dialog actions reachable in the visual viewport, including with a keyboard open.
- **Do** retain labels, keyboard navigation, visible focus, Escape dismissal and trigger focus restoration.
- **Do** use actual sourced token imagery and a readable fallback.

### Don't:

- **Don't** add a marketing hero, decorative animation or a dark-mode toggle to this established bright workspace.
- **Don't** use exposure colors or concentration changes as a claim of investment safety.
- **Don't** replace missing financial data or relationships with invented figures or imagery.
- **Don't** clip token results to the height of the form that opened them.
- **Don't** hide unresolved coverage or allow additional interpretation to displace the deterministic comparison.
