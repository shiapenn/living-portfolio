# A204 — WP-19.1b Public Frame Completion

| Field | Value |
| --- | --- |
| Report ID | A204 |
| Date | 2026-12-06 |
| Author | A (Implementer) |
| Task ID | `WP-19.1b` |
| Evidence SHA | `9bc1f1f7f32d40a28332582706e22db9edf7c1d0` |
| CI run | Local verification green (`pnpm test` 23/23, `pnpm typecheck` 23/23, `pnpm design:audit` 0 violations, `K117`–`K125` 9/9 green, 8/9 canary failures on `6243487`, 106 contact sheets -> `~/Desktop/wp19-1b-contact-sheets.zip`) |

---

## 1. Scope

- `[implemented]` **V61 (Routes):** `/ask` -> 301 `/?ask=1[&q=...]`, `/timeline` -> 301 `/?timeline=1[&as_of=...]`, excluded from `/sitemap.xml` and static export; `/ask/status/:token` stays 200; `/now` and `/uses` untouched.
- `[implemented]` **V96 (Geometry):** 320px equal panels, 48px full-height strips, both open at >=1280, one-at-a-time at 1024–1279, Story >= 640px, `@container pub-story` margin-rail collapse, <1024 overlay sheets (Ask z-index > Time rail z-index, focus trap, Esc, focus return), 160ms push (0ms reduced motion).
- `[implemented]` **V64 (Panels):** Full viewport height (top=0 beside header), panel icon toggles in strip/top row, zero internal close buttons, zero retired full-page links; Time rail vertical strata timeline with `UX-44` fix (`resolveRevisionAsOf`); Ask When/Where/What/textarea/distinct answer block.
- `[implemented]` **V63 (Header & Mobile Sheet):** Desktop = owner name + About/Work/Writing/Build/Book; Mobile (<1024) = owner name + menu icon opening 3-section bottom sheet (Time rail, vertical tabs, Ask).
- `[implemented]` **V62 (Footer):** (1) `© 2026 [owner]` + RSS + shared ThemeToggle; (2) giant full-width owner name (`footer-monument` token & contract role, 2 lines max, 40-char stress-tested at 320/1280/1920); (3) divider; (4) centred permanent attribution linking to GitHub repo and Apache-2.0 license.
- `[implemented]` **404:** `404 - Page not found` + primary `Book a conversation` + secondary `Return to Home Page`.

## 2. CI Evidence

- `pnpm design:audit`: PASSED (0 violations across L0–L7).
- `node scripts/verify-ui-guards`: PASSED (144 files, 0 violations).
- `node scripts/verify-css-architecture`: PASSED (specificity 133 <= 133, 0 regressions).
- `node scripts/verify-no-form-literals`: PASSED (27 <= 27).
- `node scripts/snapshot-dom-ids --check`: PASSED (343 DOM ids, 59 data-* hooks).
- `pnpm typecheck`: PASSED (23/23 tasks).
- `pnpm test`: PASSED (23/23 tasks; 421 API, 128 web, 37 core, 7 design-tokens).
- `tests/e2e/wp19-1b-public-frame.spec.ts` (K117–K125): 9/9 PASSED on WP-19.1b; 8/9 FAILED on `6243487` canary.
- `tests/e2e/wp19-0-invariants.spec.ts`: PASSED (admin 146 states 0 violations; public allowlist 0/10, 0 violations).

## 3. Tests Added and Count Change

- Added `tests/e2e/wp19-1b-public-frame.spec.ts` (+9 E2E tests: K117–K125).
- Updated `tests/e2e/public-states-manifest.ts` (retired `pub-timeline`, `pub-timeline-asof`, `pub-ask`; added `pub-menu-sheet-open`, `pub-timeline-panel-open`, `pub-ask-panel-open`, `pub-both-panels-open`, `pub-one-panel-open`, `pub-overlay-panel`, `pub-footer`).

## 4. Files Touched

- `apps/api/src/api.test.ts`
- `apps/api/src/conformance/p0-probes.conformance.test.ts`
- `apps/api/src/conformance/staging-safeguards.conformance.test.ts`
- `apps/api/src/conformance/web-decoupling.conformance.test.ts`
- `apps/api/src/conformance/wp11-accessibility.conformance.test.ts`
- `apps/api/src/conformance/wp11-copy-harmonization.conformance.test.ts`
- `apps/api/src/conformance/wp11-nav-states.conformance.test.ts`
- `apps/api/src/routes/timeline.ts`
- `apps/web/src/components/strata-timeline-rail.ts`
- `apps/web/src/components/strata-timeline.ts`
- `apps/web/src/layouts/public-panels.ts`
- `apps/web/src/layouts/public-shell.ts`
- `apps/web/src/lib/public-frame-context.ts`
- `apps/web/src/pages/admin/entries/list.ts`
- `apps/web/src/pages/admin/import.ts`
- `apps/web/src/pages/admin/setup.ts`
- `apps/web/src/pages/public/entries-index.ts`
- `apps/web/src/pages/public/entry.ts`
- `apps/web/src/pages/public/home.ts`
- `apps/web/src/pages/public/not-found.ts`
- `apps/web/src/routes/public-routes.ts`
- `apps/web/src/settings/modules/site.ts`
- `apps/web/src/web.test.ts`
- `apps/worker/src/worker.test.ts`
- `apps/worker/src/worker.ts`
- `docs/INDEX.md`
- `docs/audits/dom-id-baseline.json`
- `docs/audits/register.yml`
- `docs/design/contract/typography.json`
- `docs/design/tokens-public.md`
- `docs/design/tokens.md`
- `docs/design/variant-ledger.json`
- `docs/doc-registry.json`
- `docs/execution-reports/A203-wp-1813e-setup-and-import-journeys.md`
- `docs/plans/backlog.yml`
- `packages/core/src/algorithms/temporal.ts`
- `packages/design-tokens/packs/public.json`
- `packages/design-tokens/src/contract-expectations.ts`
- `packages/design-tokens/src/generated.ts`
- `packages/design-tokens/src/public.css`
- `packages/ui-public/src/components/shell/shell.css`
- `tests/e2e/auth.spec.ts`
- `tests/e2e/baselines-linux.spec.ts`
- `tests/e2e/baselines/linux/editor-drawer-launcher-1280px-light.png`
- `tests/e2e/baselines/linux/editor-drawer-launcher-320px-light.png`
- `tests/e2e/baselines/linux/entries-320px-light.png`
- `tests/e2e/baselines/linux/entries-empty-1280px-light.png`
- `tests/e2e/baselines/linux/entries-empty-320px-light.png`
- `tests/e2e/baselines/linux/entries-import-button-1280px-light.png`
- `tests/e2e/baselines/linux/entries-import-button-320px-light.png`
- `tests/e2e/baselines/linux/entries-paged-first-1280px-light.png`
- `tests/e2e/baselines/linux/entries-paged-first-320px-light.png`
- `tests/e2e/baselines/linux/entries-paged-last-320px-light.png`
- `tests/e2e/baselines/linux/entries-paged-middle-1280px-light.png`
- `tests/e2e/baselines/linux/entries-paged-middle-320px-light.png`
- `tests/e2e/baselines/linux/import-1280px-light.png`
- `tests/e2e/baselines/linux/import-320px-light.png`
- `tests/e2e/baselines/linux/import-add-1280px-light.png`
- `tests/e2e/baselines/linux/import-add-320px-light.png`
- `tests/e2e/baselines/linux/import-done-1280px-light.png`
- `tests/e2e/baselines/linux/import-done-320px-light.png`
- `tests/e2e/baselines/linux/import-file-errors-1280px-light.png`
- `tests/e2e/baselines/linux/import-file-errors-320px-light.png`
- `tests/e2e/baselines/linux/import-plan-1280px-light.png`
- `tests/e2e/baselines/linux/import-plan-320px-light.png`
- `tests/e2e/baselines/linux/import-review-1280px-light.png`
- `tests/e2e/baselines/linux/import-review-320px-light.png`
- `tests/e2e/baselines/linux/settings-index-1280px-light.png`
- `tests/e2e/baselines/linux/settings-index-320px-light.png`
- `tests/e2e/baselines/linux/settings-site-1280px-light.png`
- `tests/e2e/baselines/linux/settings-site-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-1-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-1-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-2-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-2-url-empty-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-2-url-empty-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-3-connected-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-3-connected-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-3-key-error-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-3-key-error-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-3-provider-selected-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-3-provider-selected-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-4-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-4-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-5-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-5-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-preview-editorial-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-preview-editorial-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-preview-monospace-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-preview-monospace-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-preview-sans-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-preview-sans-320px-light.png`
- `tests/e2e/baselines/linux/toast-draft-restored-320px-light.png`
- `tests/e2e/baselines/linux/toast-failure-1280px-light.png`
- `tests/e2e/baselines/linux/toast-failure-320px-light.png`
- `tests/e2e/baselines/linux/toast-stack-320px-light.png`
- `tests/e2e/baselines/linux/toast-undo-320px-light.png`
- `tests/e2e/baselines/linux/today-1280px-light.png`
- `tests/e2e/baselines/linux/today-320px-light.png`
- `tests/e2e/baselines/linux/today-storage-warning-1280px-light.png`
- `tests/e2e/baselines/linux/today-storage-warning-320px-light.png`
- `tests/e2e/public-states-manifest.ts`
- `tests/e2e/structure-import.spec.ts`
- `tests/e2e/wp11-navigation-and-states.spec.ts`
- `tests/e2e/wp17-manifest.ts`
- `tests/e2e/wp18-10-corrective-audit.spec.ts`
- `tests/e2e/wp18-12-invariants.spec.ts`
- `tests/e2e/wp18-13d-design-carryover.spec.ts`
- `tests/e2e/wp18-6-import-polish.spec.ts`
- `tests/e2e/wp18-7-real-file-import.spec.ts`
- `tests/e2e/wp19-0-invariants.spec.ts`
- `tests/e2e/wp19-1a-public-shell.spec.ts`
- `tests/e2e/wp19-1b-public-frame.spec.ts`

## 5. Register and Backlog Changes

- Marked `20261106-UX-44` as `fixed` in `docs/audits/register.yml` (verified by `A204` / `tests/e2e/wp19-1b-public-frame.spec.ts`).
- Marked `WP-19.1b` as `status: done` in `docs/plans/backlog.yml`.
- Registered `A204` in `docs/doc-registry.json` and regenerated `docs/INDEX.md`.
- Updated `docs/audits/dom-id-baseline.json`, `docs/design/contract/typography.json`, and `docs/design/variant-ledger.json`.
- Ratchets: `public-intake-allowlist.json` 0/10, `css-baseline.json` 133/133, `i11-literals-baseline.json` 27/27.

## 6. Not Done (Tagged)

None. `/now` and `/uses` remain unlinked standalone routes until `WP-18.14b`; `WP-18.14a` is out of scope per stop condition.

## 7. Changes to Earlier Reports

- None.

## 8. Receipt Gate Self-Validation

```
=== Validating Receipt A204-wp-191b-public-frame-completion.md ===

✓ [HEADER-CHECK] Mandatory headers verified (6/6 present).
✓ [ANCESTOR-CHECK] Evidence SHA '9bc1f1f7f32d40a28332582706e22db9edf7c1d0' is an ancestor of HEAD.
✓ [FILES-TOUCHED] Matches git diff 87c4630b9cc58fa9d86e6406fbb82321b94bb6fd..9bc1f1f7f32d40a28332582706e22db9edf7c1d0 (114 files verified).
✓ [SECTIONS-CHECK] Mandatory sections 1 through 9 verified for A204-wp-191b-public-frame-completion.md.
Found 0 section(s) marked verbatim.

🎉 All receipt checks PASSED for A204-wp-191b-public-frame-completion.md.
```

## 9. Handover Decision
- Decision: RECOMMENDED
- Rule(s): HO-R3
- Receipts since last handover: 188 (A203, A204)
- Clean-boundary preconditions: met
- Next action: stop after WP-19.1b PR merges and both contact-sheet zips are delivered (do not start WP-18.14a)
