---
doc_id: L068
doc_class: L
title: Design Invariants & K-Check Mapping
status: active
owner: Engineering
created: 2026-12-01
updated: 2026-12-02
---

# Design Invariants & K-Check Mapping

## Purpose

WP-19.0 (V34 / V36) replaces piecemeal per-WP checks with six generic invariants (`I1`–`I6`) enforced across every manifest state (admin and public) from the machine-readable design contract in `docs/design/contract/*.json`. No historical K-check is retired without an explicit mapping below.

## Generic Invariants (`tests/e2e/wp19-0-invariants.spec.ts`)

| Invariant | Scope | Contract Source | What It Enforces |
| --- | --- | --- | --- |
| **I1** | Admin + Public | `contract/relations.json` | Closed-world vertical adjacency (`S1`–`S5`), zero negative overlaps, public intake allowlist (`<= 10`) |
| **I2** | Admin + Public | `contract/buttons.json`, `contract/breakpoints.json` | Horizontal ink edges (including `.lp-btn-text`, `.lp-btn-text-danger`, and `.lp-icon-btn`), public intake allowlist (`<= 10`) |
| **I3** | Admin | `contract/components.json`, `docs/design/components.json` | Registered `data-c` primitives only; valid variants, levels, and slots; no raw `lp-*` controls |
| **I4** | Admin | `contract/vocabulary.json` | Closed `StatusLabel` vocabulary from one source; zero static identical statuses across `>= 3` sibling items |
| **I5** | Admin | `contract/feedback.json` | ADR-025 feedback placement: inline field/file errors, no tall Notice inside media dialog, `aria-busy` without `disabled` |
| **I6** | Admin | `contract/vocabulary.json`, `contract/components.json` | Content census: canonical action verbs, forbidden generic verb rejection (`Submit`, `OK`, `Proceed`, `Erase`) |
| **I7** | Admin | `tests/e2e/wp18-12-admin-carryover.spec.ts` | Delivered in WP-18.12 (`K68`–`K74` admin carry-over invariants) |
| **I8** | Admin | `tests/e2e/wp18-12-admin-carryover.spec.ts` | Delivered in WP-18.12 (`K68`–`K74` admin carry-over invariants) |
| **I9** | Admin | `tests/e2e/wp18-12-admin-carryover.spec.ts` | Delivered in WP-18.12 (`K68`–`K74` admin carry-over invariants) |
| **I10** | Admin + Public | *planned (`WP-18.13c`, V82)* | Planned: Choice selection logic & visual state invariant (`V55`/`V70`, `V82`) |
| **I11** | Admin + Public | *planned (`WP-18.13c`, V82)* | Planned: Overlay / dialog z-ladder & toast stacking placement invariant (`V65`, `V72`, `V82`) |
| **I12** | Admin + Public | *planned (`WP-18.13c`, V82)* | Planned: Interactive hit-box, hover target, and empty-state button specificity invariant (`V66`, `V82`) |
| **I13** | Public | *planned (`WP-19.1b`)* | Planned: Public frame panel geometry (full height, equal width, icon-in-strip, no close button) & header/footer/mobile-sheet invariant (`V61`–`V64`, `V71`) |

## Complete K-Check to Invariant Mapping

| Historical Checks | Origin WP | Mapped To | Disposition |
| --- | --- | --- | --- |
| `K1`–`K12` | WP-17.9 / WP-17.12 | `I3`, `I4`, `I6` + `scripts/verify-ui-guards` | Superseded by `I3`/`I4`/`I6` + static guards; kept active until WP-19.1 cleanup |
| `K13`–`K21` | WP-17.13 / WP-17.14 | `I1`, `I3`, `scripts/design-audit` (`L0`–`L7`) | Covered by `I1` + `design:audit` |
| `K22`–`K27` | WP-17.14 / WP-17.15 | `I1` (closed-world vertical relations) | Covered by `I1` (`wp17-14-closed-world-audit.spec.ts` remains as detailed pair-table verifier) |
| `K28`–`K36` | WP-17.15 / WP-17.16 | `I2`, `I3`, `HA1`–`HA5` | Covered by `I2` + `I3` |
| `K37`–`K43` | WP-18.4–WP-18.9 | Journey specs (`wp18-4`..`wp18-9`) + `I5` | Behavioural journeys kept; layout/feedback covered by `I1`/`I5` |
| `K44`–`K54` | WP-18.10 | `I1`, `I2`, `I3`, `I5`, `V35` baselines | Covered by `I1`/`I2`/`I3`/`I5` + pixel baselines |
| `K55` (Centred dialog, inline file error, height delta) | WP-18.11 (V17) | `I1`, `I5`, `V35` baselines | Covered by `I1`/`I5` + `wp18-11-corrective-audit.spec.ts` |
| `K56` (Media edit preview, Replace, Remove from entry) | WP-18.11 (V18) | `I3`, `I5`, `V35` baselines | Covered by `I3`/`I5` + journey |
| `K57` (Decorative Choice trailing indicator, disabled Alt) | WP-18.11 (V19) | `I2`, `I3`, `V35` baselines | Covered by `I2`/`I3` |
| `K58` (Busy button `aria-busy`, no `disabled`, spinner) | WP-18.11 (V20) | `I5` | Covered by `I5` |
| `K59` (Toolbar Columns button, distinct source glyph, tooltips) | WP-18.11 (V21) | `I2`, `I3` | Covered by `I2`/`I3` |
| `K60` (BackLink top-only, import-done StatusLine) | WP-18.11 (V22) | `I1`, `I5` | Covered by `I1`/`I5` |
| `K61` (Text-button ink-edge alignment `HA5`) | WP-18.11 (V28) | `I2` | Covered by `I2` |
| `K62` (No static identical statuses, derived Visibility/Structure) | WP-18.11 (V25–V27) | `I4` | Covered by `I4` |
| `K63` (Storage/Media split, `formatBytes`, Unused Delete only) | WP-18.11 (V24) | `I3`, `I4`, `V35` baselines | Covered by `I3`/`I4` + `wp18-9-storage.spec.ts` |
| `K64` (Import review confidence, collapsible Edit details, spacing) | WP-18.11 (V27) | `I1`, `I4`, `V35` baselines | Covered by `I1`/`I4` |
| `K65` (V29 irreversible `text-danger` + `data-consequence`) | WP-18.11 (V29) | `I3`, `contract/buttons.json` | Covered by `I3` |
| `K66` (Feedback placement: quick-log-error & import-file-errors) | WP-18.11 (V23) | `I5` | Covered by `I5` |
| `K67` (Public video decoded frame, no spinner) | WP-18.11 (V30) | `V35` baselines + `wp18-4-editor-media.spec.ts` | Covered by `V35` pixel baseline |
| `K68`–`K74` (Admin carry-over & Linux pixel baseline checks) | WP-18.12 (V37–V47) | `I7`–`I9` + `wp18-12-admin-carryover.spec.ts` | Delivered in WP-18.12 |
| `K75` (Setting written -> API restarted -> read back equal across all groups) | WP-18.13b (V67) | *planned (`WP-18.13b`)* | Planned: Postgres settings persistence |
| `K76` (Setup-to-Settings round-trip equality for every setup field) | WP-18.13b (V67) | *planned (`WP-18.13b`)* | Planned: single key per fact across Setup & Settings |
| `K77` (Fresh browser context with session cookie & empty `sessionStorage` mutating call succeeds) | WP-18.13b (V69) | *planned (`WP-18.13b`)* | Planned: CSRF hydration from `GET /api/auth/session` + single 403 retry |
| `K78` (CSRF failure copy differs from permission 403 copy; real permission 403 preserved) | WP-18.13b (V69) | *planned (`WP-18.13b`)* | Planned: `formatters.ts` CSRF vs permission error separation |
| `K79` (Provider API key never in any GET response or plaintext DB dump — sentinel test) | WP-18.13b (V68) | *planned (`WP-18.13b`)* | Planned: AES-256-GCM encryption at rest & `hasKey`-only GET |
| `K80` (Provider test adapter 401 -> `ok:false` with reason; success -> `ok:true`; no "any non-empty string" path) | WP-18.13b (V68) | *planned (`WP-18.13b`)* | Planned: injected-fetch provider test adapter |
| `K81` (Origin resolver: sitemap, RSS, `robots.txt`, CORS contain configured origin; empty falls back to request origin) | WP-18.13b (V79) | *planned (`WP-18.13b`)* | Planned: unified origin resolver (`setting > env > request`) |
| `K82` (Owner-name setting changes public header text; fallback to `PUBLIC_OWNER_NAME` when unset) | WP-18.13b (V80) | *planned (`WP-18.13b`)* | Planned: single owner display-name reader across header/About/Home |
| `K83`–`K88` (Choice logic, Toast V65, text-button hit-box V66, z-ladder V72, media dialog, empty-state, import status, V81–V82) | WP-18.13c | *planned (`WP-18.13c`, `I10`–`I12`)* | Planned: design-system carry-over & check hardening |
| `K89`+ (Setup/Import journeys, Public frame V61–V64/V71/UX-44, Unified Entries, Pages/Site, Editor, Public pages) | WP-18.13d..WP-19.2 | *planned (`WP-18.13d`..`WP-19.2`, `I13`)* | Planned: reserved for post-18.13c slices through Gate `GFE` |

## Public Intake Allowlist (`docs/design/contract/public-intake-allowlist.json`)

Five measured public `I1`/`I2` items from WP-18.10 A.10 are explicitly allowlisted (cap: `<= 10`) as the WP-19.1 intake and intentionally untouched in WP-19.0:

1. `pub-i1-heading-to-content-tight`: heading-to-content gap below `S1` floor on public pages.
2. `pub-i2-meta-indent-offset`: public metadata ink left offset relative to container content edge.
3. `pub-i2-right-rail-short`: public right rail ends short of container right edge at desktop width.
4. `pub-i2-nav-edge-inset`: public top navigation uses expressive container inset outside admin grid.
5. `pub-i1-media-caption-rhythm`: public media/embed blocks use expressive spacing tokens pending WP-19.1 public relations table.
