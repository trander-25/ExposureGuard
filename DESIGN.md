# ExposureGuard AI design system

Mode: Operate. Kind: software / financial exposure analysis.

Current refinement: the main view is the compact two-column workspace, with no marketing hero or mandatory tutorial. src/app/design-system.css owns the rem-based typography, semantic spacing and control tokens. Body/inputs 1rem, labels/buttons/tables .9375rem, secondary .875rem, component titles 1.125rem, section titles 1.5rem, page title 2.125rem and the principal financial value 2.25rem. The original dark neutral/teal brand remains; no light-theme migration was necessary. Radix Popover + cmdk own searchable selection behavior. Advanced views and all evidence remain behind secondary disclosures.

The user's explicit financial research brief controls palette and experience. A compact top bar, typographic opening, two-column portfolio/trade work area and a wide comparison report support investment analysis. Avoid marketing templates and decorative market charts.

## Tokens
- Background #0b1015; surfaces #111a21 and #16222c; border #2b3944.
- Text #edf3f4; secondary #a7b6bf; teal #65d9c0; amber #f0bb70; error #ff9696.
- IBM Plex Sans for interface; IBM Plex Mono for figures and identifiers, self hosted.
- 8px spacing rhythm; 12px panel radius; 44px minimum interactive target.
- Charts use labels and exact values in addition to color. Current exposure slate; proposed exposure teal; overlap warnings amber.

## Signature
Before/after horizontal exposure tracks, with direct and ETF contributions explained immediately underneath. Numbers use tabular alignment. One restrained entrance on the opening, plus bar transitions after analysis; reduced motion disables these.

## Responsive and accessible behavior
Equal outer edges at 1440, 1024, 768 and 390. Work columns stack below 1000px. Portfolio rows become labelled compact blocks on mobile. Native inputs/selects and semantic forms, focus rings, skip link, live result announcements, explicit loading/empty/error states. Evidence uses native details disclosures.

## AI report extension

Retain the same financial research palette and type system. The guided analyst follows the deterministic comparison, with explicit consent, optional read-only investigation and visible backend metric chips. Evidence and execution disclosures show actual records. The identity map uses accessible buttons for real token/reference/issuer links; unsupported chain metadata stays unknown.

## Guided workflow

English for international users. First use shows a subtle Starter portfolio, populated only from verified current CMC identities, with a proposed investment ready to analyze. Existing saved portfolios are preserved, including explicit empty portfolios. No tutorial or step navigator gates use. Contextual input help, a trade preview, reversible portfolio changes and plain-language result takeaways lead the experience. Counts/HHI, raw fields and processing details use native expandable sections. Help is replayable and never gates the task. The full guide opens separately to preserve the working comparison.
