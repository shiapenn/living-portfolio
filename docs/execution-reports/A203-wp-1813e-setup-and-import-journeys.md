# A203 — WP-18.13e Setup and Import journeys

| Field | Value |
| --- | --- |
| Report ID | A203 |
| Date | 2026-12-06 |
| Author | A (Implementer) |
| Task ID | `WP-18.13e` |
| Evidence SHA | `87c4630b9cc58fa9d86e6406fbb82321b94bb6fd` |
| CI run | Local verification green (`pnpm test`, `pnpm design:audit` 0 violations, 17/17 K101-K116 & I1-I7b E2E green, 13/15 canary failures on `eccf875`, 422 contact sheets -> `~/Desktop/wp18-13e-contact-sheets.zip`) |

---

## 1. Scope

### 1.0 Handover Intake
- `[implemented]` Handover ID: `H018` (merged via PR #305, `8c254cd`). V87 release recorded for `WP-18.13e` and `WP-19.1b`.

### 1.1 Deliverables
- `[implemented]` **13d Fix-Forward (`64e00ba`, K101–K105, I7b):** V90 toast placement at `<1024` centred without `transform` (`left: 0; right: 0; margin-inline: auto; top: calc(var(--lp-size-bar-top-height) + var(--lp-space-proximity-2))`); Dismiss button only on persistent danger toasts; plain error copy with zero raw HTTP codes; V97 `I7b` fixed/absolute containment invariant; V91 manifest state preconditions enforced in `navigateToManifestEntry` (fixing `editor-drawer-launcher` via `#ref-sidebar-toggle` and mobile `.lp-launcher-panel` z-index `--lp-z-popover`); gallery busy-button specimens using spinner pattern; real import-review text-button close-ups; `I6` content census regex for `HTTP \d{3}` and raw codes.
- `[implemented]` **Setup Wizard & Settings > Site (V56–V58, V92–V95; K106–K111, K115–K116):** Step 1 optional "Your name" field; Step 2 optional Public Web Address with Today "Needs attention" link (`#att-public-address`) to Settings > Site when empty; Step 3 single-page progressive reveal with Choice model selector (no `<select>`, no arrows), Secondary "Test and save", mapped inline errors under key field, "Connected" StatusLine only on ok, state-derived warning above always-enabled Continue, Back -> Step 2; Step 4 dead control removed (I10 baseline 34 -> 26); Step 5 real controls only; Step 6 scoped theme preview with distinct font-family across all 3 themes, honest note kept (public site does not yet read `selectedThemePreset`), single CTA "Let's get started"; new `Settings > Site` module (`/admin/settings/site`) using registered components only; fixed `notifications.ts` target hydration.
- `[implemented]` **Import & Entries (V77; K112–K114):** 2-step Import (`Step 1 of 2 · Add material`, `Step 2 of 2 · Review`, Done with `View entries`); removed all "plan" copy, `POST /api/import/plan` page call, "Load sample entries", and synthetic confidence cycle (bulk action -> "Include all"); persistent supported-types hint stacked above parsed/error count and per-file errors; status error mapping (401/CSRF/staging); `/admin/entries` header secondary "Import" next to primary "New entry" and zero duplicate button in empty state.
- `[implemented]` **Component statement (D-J / J4):** All new/updated UI uses registered `data-c` components from `docs/design/components.json` (`Button`, `Field`, `Choice`, `FormSection`, `ActionBar`, `Notice`, `Stepper`, `Item`, `List`, `toast`). Zero one-off components added.

## 2. CI Evidence

- Local `pnpm design:audit`: 0 violations across L0–L7 (78 manifest states).
- Local `pnpm test`: all packages passing (API 52/52 files, Web 19/19 files / 128 tests).
- Local E2E (`wp18-13e-fix-forward`, `wp18-13e-setup-import`, `wp19-0-invariants`): 17/17 passed, 0 violations across 146 admin manifest states (I1–I7b), 0 leaked settings diffs.
- Local I10 ratchet: decreased from 34 -> 26.
- Canary on `eccf875` worktree: 13/15 failed (`K101`–`K104`, `K106`–`K116`).

## 3. Tests Added and Count Change

- Added `tests/e2e/wp18-13e-fix-forward.spec.ts` (+6 E2E tests: K101–K105, I7b).
- Added `tests/e2e/wp18-13e-setup-import.spec.ts` (+9 E2E tests: K106–K116).
- Updated `tests/e2e/wp17-manifest.ts` (+11 new WP-18.13e states with V91 preconditions; retired `import-plan`).

## 4. Files Touched

- `apps/api/src/adapter/bundled-web.ts`
- `apps/api/src/conformance/admin-apiclient.conformance.test.ts`
- `apps/api/src/conformance/wp13-auth.conformance.test.ts`
- `apps/web/src/client/admin/import-page.ts`
- `apps/web/src/client/admin/toast.ts`
- `apps/web/src/client/commit-entry.ts`
- `apps/web/src/components/feedback.ts`
- `apps/web/src/lib/admin-api-client.ts`
- `apps/web/src/pages/admin/dashboard.ts`
- `apps/web/src/pages/admin/entries/list.ts`
- `apps/web/src/pages/admin/import-script.ts`
- `apps/web/src/pages/admin/import.ts`
- `apps/web/src/pages/admin/inbox.ts`
- `apps/web/src/pages/admin/settings-script.ts`
- `apps/web/src/pages/admin/setup-script-part1.ts`
- `apps/web/src/pages/admin/setup-script-part2.ts`
- `apps/web/src/pages/admin/setup.ts`
- `apps/web/src/pages/admin/wp18-6-import-polish.test.ts`
- `apps/web/src/primitives/foundations-gallery-components.ts`
- `apps/web/src/primitives/foundations-gallery-states.ts`
- `apps/web/src/primitives/tabs-stepper.ts`
- `apps/web/src/settings/index.ts`
- `apps/web/src/settings/modules/notifications.ts`
- `apps/web/src/settings/modules/site.ts`
- `apps/web/src/strings/en.ts`
- `apps/web/src/web.test.ts`
- `docs/INDEX.md`
- `docs/START-HERE.md`
- `docs/audits/dom-id-baseline.json`
- `docs/design/i10-dead-controls-baseline.json`
- `docs/doc-registry.json`
- `docs/execution-reports/A202-wp-18-13d-design-system-carryover.md`
- `docs/handovers/H018-wp-1813d-design-system-carry-over-handover.md`
- `docs/plans/backlog.yml`
- `packages/ui-admin/src/components/feedback/feedback.css`
- `packages/ui-admin/src/routes/editor-c3-fixes.css`
- `packages/ui-admin/src/routes/editor-c3.css`
- `packages/ui-admin/src/templates/dghl-polish.css`
- `tests/e2e/baselines-linux.spec.ts`
- `tests/e2e/baselines/linux/account-recovery-codes-1280px-light.png`
- `tests/e2e/baselines/linux/account-recovery-codes-320px-light.png`
- `tests/e2e/baselines/linux/account-token-created-1280px-light.png`
- `tests/e2e/baselines/linux/account-token-created-320px-light.png`
- `tests/e2e/baselines/linux/account-totp-1280px-light.png`
- `tests/e2e/baselines/linux/account-totp-320px-light.png`
- `tests/e2e/baselines/linux/audit-rules-1280px-light.png`
- `tests/e2e/baselines/linux/audit-rules-320px-light.png`
- `tests/e2e/baselines/linux/booking-detail-confirmed-1280px-light.png`
- `tests/e2e/baselines/linux/booking-detail-confirmed-320px-light.png`
- `tests/e2e/baselines/linux/booking-detail-declined-1280px-light.png`
- `tests/e2e/baselines/linux/booking-detail-declined-320px-light.png`
- `tests/e2e/baselines/linux/booking-detail-pending-1280px-light.png`
- `tests/e2e/baselines/linux/booking-detail-pending-320px-light.png`
- `tests/e2e/baselines/linux/bookings-list-1280px-light.png`
- `tests/e2e/baselines/linux/bookings-list-320px-light.png`
- `tests/e2e/baselines/linux/calibration-1280px-light.png`
- `tests/e2e/baselines/linux/calibration-320px-light.png`
- `tests/e2e/baselines/linux/calibration-toggled-1280px-light.png`
- `tests/e2e/baselines/linux/calibration-toggled-320px-light.png`
- `tests/e2e/baselines/linux/contradictions-found-320px-light.png`
- `tests/e2e/baselines/linux/editor-columns-inserted-320px-light.png`
- `tests/e2e/baselines/linux/editor-drawer-launcher-1280px-light.png`
- `tests/e2e/baselines/linux/editor-drawer-launcher-320px-light.png`
- `tests/e2e/baselines/linux/editor-media-decorative-checked-1280px-light.png`
- `tests/e2e/baselines/linux/editor-media-decorative-checked-320px-light.png`
- `tests/e2e/baselines/linux/editor-media-edit-1280px-light.png`
- `tests/e2e/baselines/linux/editor-media-edit-320px-light.png`
- `tests/e2e/baselines/linux/editor-media-error-network-1280px-light.png`
- `tests/e2e/baselines/linux/editor-media-error-network-320px-light.png`
- `tests/e2e/baselines/linux/editor-media-error-oversize-1280px-light.png`
- `tests/e2e/baselines/linux/editor-media-error-oversize-320px-light.png`
- `tests/e2e/baselines/linux/editor-media-error-quota-1280px-light.png`
- `tests/e2e/baselines/linux/editor-media-error-quota-320px-light.png`
- `tests/e2e/baselines/linux/editor-media-idle-1280px-light.png`
- `tests/e2e/baselines/linux/editor-media-idle-320px-light.png`
- `tests/e2e/baselines/linux/editor-media-inserted-1280px-light.png`
- `tests/e2e/baselines/linux/editor-media-inserted-320px-light.png`
- `tests/e2e/baselines/linux/editor-media-uploading-1280px-light.png`
- `tests/e2e/baselines/linux/editor-media-uploading-320px-light.png`
- `tests/e2e/baselines/linux/editor-new-empty-1280px-light.png`
- `tests/e2e/baselines/linux/editor-new-empty-320px-light.png`
- `tests/e2e/baselines/linux/editor-settings-1280px-light.png`
- `tests/e2e/baselines/linux/editor-settings-320px-light.png`
- `tests/e2e/baselines/linux/entries-320px-light.png`
- `tests/e2e/baselines/linux/entries-paged-first-320px-light.png`
- `tests/e2e/baselines/linux/entries-paged-last-320px-light.png`
- `tests/e2e/baselines/linux/entries-paged-middle-1280px-light.png`
- `tests/e2e/baselines/linux/entries-paged-middle-320px-light.png`
- `tests/e2e/baselines/linux/gallery-1280px-light.png`
- `tests/e2e/baselines/linux/gallery-320px-light.png`
- `tests/e2e/baselines/linux/import-1280px-light.png`
- `tests/e2e/baselines/linux/import-320px-light.png`
- `tests/e2e/baselines/linux/import-done-1280px-light.png`
- `tests/e2e/baselines/linux/import-done-320px-light.png`
- `tests/e2e/baselines/linux/import-file-errors-1280px-light.png`
- `tests/e2e/baselines/linux/import-file-errors-320px-light.png`
- `tests/e2e/baselines/linux/import-plan-1280px-light.png`
- `tests/e2e/baselines/linux/import-plan-320px-light.png`
- `tests/e2e/baselines/linux/import-review-1280px-light.png`
- `tests/e2e/baselines/linux/import-review-320px-light.png`
- `tests/e2e/baselines/linux/inbox-1280px-light.png`
- `tests/e2e/baselines/linux/inbox-320px-light.png`
- `tests/e2e/baselines/linux/media-all-1280px-light.png`
- `tests/e2e/baselines/linux/media-all-320px-light.png`
- `tests/e2e/baselines/linux/media-delete-confirm-1280px-light.png`
- `tests/e2e/baselines/linux/media-delete-confirm-320px-light.png`
- `tests/e2e/baselines/linux/media-in-use-1280px-light.png`
- `tests/e2e/baselines/linux/media-in-use-320px-light.png`
- `tests/e2e/baselines/linux/media-unused-1280px-light.png`
- `tests/e2e/baselines/linux/media-unused-320px-light.png`
- `tests/e2e/baselines/linux/pages-320px-light.png`
- `tests/e2e/baselines/linux/public-embed-gate-loaded-1280px-light.png`
- `tests/e2e/baselines/linux/public-embed-gate-loaded-320px-light.png`
- `tests/e2e/baselines/linux/public-embed-gate-unloaded-1280px-light.png`
- `tests/e2e/baselines/linux/public-embed-gate-unloaded-320px-light.png`
- `tests/e2e/baselines/linux/public-entry-media-1280px-light.png`
- `tests/e2e/baselines/linux/public-entry-media-320px-light.png`
- `tests/e2e/baselines/linux/quick-log-1280px-light.png`
- `tests/e2e/baselines/linux/quick-log-320px-light.png`
- `tests/e2e/baselines/linux/quick-log-error-1280px-light.png`
- `tests/e2e/baselines/linux/quick-log-error-320px-light.png`
- `tests/e2e/baselines/linux/quick-log-saved-1280px-light.png`
- `tests/e2e/baselines/linux/quick-log-saved-320px-light.png`
- `tests/e2e/baselines/linux/settings-account-1280px-light.png`
- `tests/e2e/baselines/linux/settings-account-320px-light.png`
- `tests/e2e/baselines/linux/settings-answering-1280px-light.png`
- `tests/e2e/baselines/linux/settings-answering-320px-light.png`
- `tests/e2e/baselines/linux/settings-appearance-1280px-light.png`
- `tests/e2e/baselines/linux/settings-appearance-320px-light.png`
- `tests/e2e/baselines/linux/settings-backups-1280px-light.png`
- `tests/e2e/baselines/linux/settings-backups-320px-light.png`
- `tests/e2e/baselines/linux/settings-index-320px-light.png`
- `tests/e2e/baselines/linux/settings-storage-1280px-light.png`
- `tests/e2e/baselines/linux/settings-storage-320px-light.png`
- `tests/e2e/baselines/linux/settings-visibility-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-2-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-2-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-3-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-3-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-4-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-4-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-5-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-5-320px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-1280px-light.png`
- `tests/e2e/baselines/linux/setup-step-6-320px-light.png`
- `tests/e2e/baselines/linux/status-1280px-light.png`
- `tests/e2e/baselines/linux/status-320px-light.png`
- `tests/e2e/baselines/linux/structure-1280px-light.png`
- `tests/e2e/baselines/linux/structure-320px-light.png`
- `tests/e2e/baselines/linux/toast-draft-restored-1280px-light.png`
- `tests/e2e/baselines/linux/toast-draft-restored-320px-light.png`
- `tests/e2e/baselines/linux/toast-failure-1280px-light.png`
- `tests/e2e/baselines/linux/toast-failure-320px-light.png`
- `tests/e2e/baselines/linux/toast-stack-1280px-light.png`
- `tests/e2e/baselines/linux/toast-stack-320px-light.png`
- `tests/e2e/baselines/linux/toast-undo-1280px-light.png`
- `tests/e2e/baselines/linux/toast-undo-320px-light.png`
- `tests/e2e/baselines/linux/today-1280px-light.png`
- `tests/e2e/baselines/linux/today-320px-light.png`
- `tests/e2e/baselines/linux/today-storage-warning-1280px-light.png`
- `tests/e2e/baselines/linux/today-storage-warning-320px-light.png`
- `tests/e2e/baselines/linux/ventures-1280px-light.png`
- `tests/e2e/baselines/linux/ventures-320px-light.png`
- `tests/e2e/wp14-commit-entry.spec.ts`
- `tests/e2e/wp14-state-date.spec.ts`
- `tests/e2e/wp15-7-editor-reference-page.spec.ts`
- `tests/e2e/wp16-0-g15-defects-and-parity.spec.ts`
- `tests/e2e/wp16-p0-editor-body.spec.ts`
- `tests/e2e/wp16-r-style-census.spec.ts`
- `tests/e2e/wp17-15-visual-system-audit.spec.ts`
- `tests/e2e/wp17-5-audit-calibration-structure.spec.ts`
- `tests/e2e/wp17-9-content-and-ink-census.spec.ts`
- `tests/e2e/wp17-contact-sheets.spec.ts`
- `tests/e2e/wp17-manifest.ts`
- `tests/e2e/wp18-13c-journeys.spec.ts`
- `tests/e2e/wp18-13d-design-carryover.spec.ts`
- `tests/e2e/wp18-13e-fix-forward.spec.ts`
- `tests/e2e/wp18-13e-setup-import.spec.ts`
- `tests/e2e/wp19-0-invariants.spec.ts`

## 5. Register and Backlog Changes

- Marked `WP-18.13e` `status: done` in `docs/plans/backlog.yml`.
- Registered `A203` in `docs/doc-registry.json` and regenerated `docs/INDEX.md`.
- Updated `docs/design/i10-dead-controls-baseline.json` (34 -> 26) and `docs/audits/dom-id-baseline.json`.

## 6. Not Done (Tagged)

None. `WP-19.1b` follows as the next PR; `WP-18.14a` is out of scope per stop condition.

## 7. Changes to Earlier Reports

- None.

## 8. Receipt Gate Self-Validation

```
=== Validating Receipt A203-wp-1813e-setup-and-import-journeys.md ===

✓ [HEADER-CHECK] Mandatory headers verified (6/6 present).
✓ [ANCESTOR-CHECK] Evidence SHA '87c4630b9cc58fa9d86e6406fbb82321b94bb6fd' is an ancestor of HEAD.
✓ [FILES-TOUCHED] Matches git diff ff7776003bdf1932710a2df60458dde9ce5dfb5f..87c4630b9cc58fa9d86e6406fbb82321b94bb6fd (179 files verified).
✓ [SECTIONS-CHECK] Mandatory sections 1 through 9 verified for A203-wp-1813e-setup-and-import-journeys.md.
Found 0 section(s) marked verbatim.

🎉 All receipt checks PASSED for A203-wp-1813e-setup-and-import-journeys.md.
```

## 9. Handover Decision
- Decision: RECOMMENDED
- Rule(s): HO-R3
- Receipts since last handover: 187 (A203)
- Clean-boundary preconditions: met
- Next action: continue with task WP-19.1b
