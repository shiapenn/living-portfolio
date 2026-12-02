# A202 — WP-18.13d Design-System Carry-Over (V70, V65/V88, V66, V72, V81; K90–K100)

| Field | Value |
| --- | --- |
| Report ID | A202 |
| Date | 2026-12-03 |
| Author | A (Implementer) |
| Task ID | `WP-18.13d` |
| Evidence SHA | `ff7776003bdf1932710a2df60458dde9ce5dfb5f` |
| CI run | PR #304 (local `pnpm test` 23/23 packages green, `pnpm design:audit` 0 violations L0–L7, 39/39 core + K90–K100 E2E green, 9/10 K90–K100 canary failures confirmed on `6c95123`, 384 validated contact sheets -> `~/Desktop/wp18-13d-contact-sheets.zip`) |

---

## 1. Scope

Delivered `WP-18.13d` (design-system carry-over and check hardening; contract-first):
- `[implemented]` **Design Contract & Token Packs:** Updated `packages/design-tokens/packs/core.json`, `packages/design-tokens/packs/admin.json`, `docs/design/contract/components.json`, `docs/design/contract/buttons.json`, `docs/design/contract/feedback.json`, `docs/design/components.json`, and `docs/design/variant-ledger.json`; regenerated all derived outputs; `pnpm design:audit` 0 violations across L0–L7.
- `[implemented]` **V70 (Choice Logic):** Removed server-baked `.is-selected` from `renderChoiceGroup` and duplicate CSS (`:has(:checked)` only); removed dead `.theme-card` code; enforced spec-named initial defaults only (Hosting recommended option checked; Calibration `topology_audit` + `scoped_constraint_mining` on; Providers and Theme preselect nothing and Continue records "Not set").
- `[implemented]` **V65/V88 (Toast Component):** Added unified `showToast` / `clearAllToasts` module (`apps/web/src/client/admin/toast.ts`) matching server `renderToast` / `renderToastRegion`; tones neutral/success/danger; wired "No changes to save.", "Entry is now unlisted." + Undo, "Restored unsaved draft..." + Discard, "Image removed." + Undo, "Inserted.", and async failures to Toast.
- `[implemented]` **V66 (Text-Button Hit Box):** Updated `.lp-btn-text` to 32px min-height (44px at `pointer: coarse`), `padding-inline: S2` with `:first-child` negative inline-start bleed preserving ink alignment, tonal hover fill, visible focus ring.
- `[implemented]` **V72 (Z-Ladder):** Eliminated all literal z-indices (`no-literal-z-index: 4 -> 0`); staging banner on sticky (200); media dialog on modal (600) hiding format bar; lifted `#lp-launcher-panel` out of sticky header stacking context so launcher (500) sits above drawers (400).
- `[implemented]` **V81 Check Hardening & Targeted Fixes:** Removed `.lp-empty-state a`; media field errors always append inside `.lp-field` column; fixed `.lp-item-review .lp-item-status` `margin-inline-start: 0` (348px drift -> 0px); added bottom padding on `.lp-dialog-body` for Decorative image control at `320x568`; hardened I2, K71, I8, and contact-sheet harness.
- `[implemented]` **Checks (K90–K100, I12–I13) & Contact Sheets:** Added `tests/e2e/wp18-13d-design-carryover.spec.ts` and 13 new manifest states; captured 384 validated contact sheets -> `~/Desktop/wp18-13d-contact-sheets.zip`.

## 2. CI Evidence

- Local `pnpm test`: 23/23 turbo tasks passed (52/52 API test files / 421 tests; 19/19 Web test files / 128 tests; 7/7 design-tokens tests).
- Local `pnpm design:audit`: 0 violations across L0–L7.
- Local `node scripts/verify-css-architecture`: `no-baked-is-state` 38 -> 32, `no-literal-z-index` 4 -> 0 (all other rules unchanged).
- Local E2E (`wp18-13d-design-carryover`, `auth`, `wp18-12-invariants`, `wp19-0-invariants`): 39/39 passed, 0 flakes, V84 global teardown 0 leaked diffs.
- Canary on `6c95123`: 9/10 failed (`K90/K91`, `K92`, `K93`, `K94`, `K95/I12`, `K96`, `K97`, `K98/I13` card #0 delta=348.1px, `K100`).

## 3. Tests Added and Count Change

- Added `tests/e2e/wp18-13d-design-carryover.spec.ts` (+10 E2E tests covering K90–K100 and I12–I13).
- Updated `tests/e2e/wp17-manifest.ts` (+13 manifest states: `setup-step-2..6`, `calibration-toggled`, `editor-new-empty`, `editor-settings`, `editor-drawer-launcher`, `toast-undo`, `toast-stack`, `toast-draft-restored`, `toast-failure`).

## 4. Files Touched

- `apps/api/src/adapter/bundled-web.ts`
- `apps/api/src/routes/settings.ts`
- `apps/api/src/settings/runtime-settings-service.ts`
- `apps/web/src/client/admin/editor-media-helpers.ts`
- `apps/web/src/client/admin/editor-media.ts`
- `apps/web/src/client/admin/editor-page.ts`
- `apps/web/src/client/admin/toast.ts`
- `apps/web/src/client/containers.ts`
- `apps/web/src/client/draft-buffer.ts`
- `apps/web/src/client/item-renderer.ts`
- `apps/web/src/components/feedback.ts`
- `apps/web/src/components/index.ts`
- `apps/web/src/layouts/admin-shell.ts`
- `apps/web/src/pages/admin/gallery.ts`
- `apps/web/src/pages/admin/import-script.ts`
- `apps/web/src/pages/admin/setup-script-part1.ts`
- `apps/web/src/pages/admin/setup.ts`
- `apps/web/src/patterns/provider-flow.ts`
- `apps/web/src/primitives/choice.ts`
- `apps/web/src/primitives/dcomp.test.ts`
- `apps/web/src/primitives/foundations-gallery-components.ts`
- `apps/web/src/primitives/foundations-gallery-states.ts`
- `docs/design/components.json`
- `docs/design/components.md`
- `docs/design/contract/buttons.json`
- `docs/design/contract/components.json`
- `docs/design/contract/feedback.json`
- `docs/design/css-baseline.json`
- `docs/design/tokens-admin.md`
- `docs/design/tokens-core.md`
- `docs/design/tokens.md`
- `docs/design/variant-ledger.json`
- `docs/execution-reports/A201-wp-18-13c-hygiene-and-ratchets.md`
- `docs/plans/backlog.yml`
- `packages/design-tokens/packs/admin.json`
- `packages/design-tokens/packs/core.json`
- `packages/design-tokens/src/contract-expectations.ts`
- `packages/design-tokens/src/core.css`
- `packages/design-tokens/src/generated.ts`
- `packages/design-tokens/src/tokens.css`
- `packages/design-tokens/tokens.json`
- `packages/ui-admin/src/base/reset-and-typography.css`
- `packages/ui-admin/src/components/choice/choice.css`
- `packages/ui-admin/src/components/feedback/feedback.css`
- `packages/ui-admin/src/components/item/item.css`
- `packages/ui-admin/src/components/overlay/overlay.css`
- `packages/ui-admin/src/patterns/dsys-foundations.css`
- `packages/ui-admin/src/routes/editor-fullscreen.css`
- `packages/ui-admin/src/routes/editor-reference.css`
- `packages/ui-admin/src/shell/admin-header.css`
- `packages/ui-admin/src/shell/layout-templates.css`
- `packages/ui-admin/src/templates/dghl-polish.css`
- `packages/ui-public/src/components/shell/shell.css`
- `scripts/verify-ui-guards`
- `tests/e2e/auth.spec.ts`
- `tests/e2e/public-states-manifest.ts`
- `tests/e2e/wp17-contact-sheets.spec.ts`
- `tests/e2e/wp17-manifest.ts`
- `tests/e2e/wp18-12-invariants.spec.ts`
- `tests/e2e/wp18-13d-design-carryover.spec.ts`
- `tests/e2e/wp19-0-invariants.spec.ts`

## 5. Register and Backlog Changes

- Marked `WP-18.13d` `status: done` in `docs/plans/backlog.yml`.
- Registered `A202` in `docs/doc-registry.json` and regenerated `docs/INDEX.md`.

## 6. Not Done (Tagged)

None. All `WP-18.13d` design-system carry-over and check-hardening deliverables are complete (`WP-18.13e` is out of scope per stop condition).

## 7. Changes to Earlier Reports

- None.

## 8. Receipt Gate Self-Validation

```
=== Validating Receipt A202-wp-18-13d-design-system-carryover.md ===

✓ [HEADER-CHECK] Mandatory headers verified (6/6 present).
✓ [ANCESTOR-CHECK] Evidence SHA 'ff7776003bdf1932710a2df60458dde9ce5dfb5f' is an ancestor of HEAD.
✓ [FILES-TOUCHED] Matches git diff 18368c222d27f7d7ce4398ad670c164cef73d972..ff7776003bdf1932710a2df60458dde9ce5dfb5f (61 files verified).
✓ [SECTIONS-CHECK] Mandatory sections 1 through 9 verified for A202-wp-18-13d-design-system-carryover.md.
Found 0 section(s) marked verbatim.

🎉 All receipt checks PASSED for A202-wp-18-13d-design-system-carryover.md.
```

## 9. Handover Decision
- Decision: REQUIRED
- Rule(s): HO-R3
- Receipts since last handover: 186 (A202)
- Clean-boundary preconditions: met
- Next action: Merge `WP-18.13d` PR #304 when all CI checks are green and Linux baselines are synced, deliver `~/Desktop/wp18-13d-contact-sheets.zip`, and stop (do not start `WP-18.13e`).
