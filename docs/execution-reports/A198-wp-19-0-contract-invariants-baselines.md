# A198 — WP-19.0 Contract-as-Data, Single Renderer, Invariants I1-I6 & Pixel Baselines

| Field | Value |
| --- | --- |
| Report ID | A198 |
| Date | 2026-12-01 |
| Author | A (Implementer) |
| Task ID | `WP-19.0` |
| Evidence SHA | `172374182aadabbe8ba5ca37989919bf544bd68b` |
| CI run | Pending PR creation (local design:audit L0-L7 0 violations, verify-ui-guards 0 violations, 23/23 unit/conformance tasks green, I1-I6 admin 0 violations, V36 public 5/10 allowlist 0 unexpected, V35 pixel baselines 106/106 0 visual diff vs WP-18.11) |

---

## 1. Scope

Delivered `WP-19.0` (ADR-023, zero visual diff vs WP-18.11):
- `[implemented]` **V32 (Contract as Data & Single Vocabulary Source):** Added `docs/design/contract/*.json` (relations, typography, buttons, vocabulary, components, feedback, breakpoints, public-intake-allowlist) and generator `scripts/generate-design-contract.mjs` with `--check` drift guard in `verify-fast`, `verify-design-boundaries`, and `contract-drift.test.ts`. Unified `STATUS_VOCABULARY` across `chip.ts`, `census-helpers.ts`, and `docs/design/content.md`.
- `[implemented]` **V33 (Single Renderer, Data-C Lint & Legacy CSS Removal):** Replaced parallel `ITEM_CLIENT_SCRIPT` with esbuild-bundled `/assets/client/item-renderer.js` reusing server `renderItem()`; added `[RAW-LP-CONTROL]` lint in `scripts/verify-ui-guards`; deleted `packages/ui-admin/src/shell/admin-shell-legacy.css` (0 remaining legacy selectors).
- `[implemented]` **V34 & V36 (Generic Invariants I1–I6 & Public Intake Allowlist):** Added `tests/e2e/wp19-0-invariants.spec.ts` covering 100% of admin manifest states (0 violations) and public `I1/I2` with explicit 5/10 WP-19.1 intake allowlist (0 unexpected violations, zero public UI fixes). Added complete `K1`–`K67` mapping in `docs/design/invariants-mapping.md` (`L068`).
- `[implemented]` **V35 (Pixel Baselines <= 4 MiB, 0 Diff vs WP-18.11):** Committed 106 baselines in `tests/e2e/baselines/darwin/` (3.41 MiB <= 4.00 MiB), added `tests/e2e/wp19-0-pixel-baselines.spec.ts` (106/106 matched WP-18.11 within `maxDiffPixelRatio: 0.001`), and enforced `update-baselines` PR-label governance in `scripts/verify-design-boundaries`.

## 2. CI Evidence

- `node scripts/generate-design-contract.mjs --check`: PASS (29 status terms, 12 relations, 5/10 public intake allowlist entries, 0 drift).
- `node scripts/verify-ui-guards`: PASS (137 files checked, 0 violations).
- `node scripts/verify-design-boundaries`: PASS (0 errors).
- `pnpm design:audit`: PASS (0 violations across L0–L7, L7 = 0).
- `pnpm test`: PASS (23/23 packages, 50/50 API test files, 407/407 API tests).
- `tests/e2e/wp19-0-invariants.spec.ts`: PASS (Admin: 100 state-viewport runs, 0 violations; Public V36: 5/10 allowlist, 13 measured intake hits, 0 unexpected).
- `tests/e2e/wp19-0-pixel-baselines.spec.ts`: PASS (106/106 matched WP-18.11 baselines within 0.001, 3.41 MiB total).

## 3. Tests Added and Count Change

- Added `apps/web/src/primitives/contract-drift.test.ts` (+2 unit tests).
- Added `tests/e2e/wp19-0-invariants.spec.ts` (+2 Playwright E2E invariant suites: I1–I6 admin + V36 public).
- Added `tests/e2e/wp19-0-pixel-baselines.spec.ts` (+2 Playwright E2E baseline integrity & pixel-diff tests).

## 4. Files Touched

- `apps/api/src/conformance/wp11-markdown-tokens.conformance.test.ts`
- `apps/web/package.json`
- `apps/web/src/client/admin/editor-media.ts`
- `apps/web/src/client/admin/tiptap-editor.ts`
- `apps/web/src/client/admin/tiptap-nodes.ts`
- `apps/web/src/client/item-renderer.ts`
- `apps/web/src/layouts/admin-shell.ts`
- `apps/web/src/pages/admin/audit.ts`
- `apps/web/src/pages/admin/bookings.ts`
- `apps/web/src/pages/admin/dashboard.ts`
- `apps/web/src/pages/admin/entries/editor-sections.ts`
- `apps/web/src/pages/admin/entries/editor-toolbar.ts`
- `apps/web/src/pages/admin/entries/editor.ts`
- `apps/web/src/pages/admin/entries/list-script.ts`
- `apps/web/src/pages/admin/entries/list.ts`
- `apps/web/src/pages/admin/import-script.ts`
- `apps/web/src/pages/admin/import.ts`
- `apps/web/src/pages/admin/inbox.ts`
- `apps/web/src/pages/admin/login.ts`
- `apps/web/src/pages/admin/media.ts`
- `apps/web/src/pages/admin/section-page.ts`
- `apps/web/src/pages/admin/setup-script-part2.ts`
- `apps/web/src/pages/admin/setup.ts`
- `apps/web/src/primitives/chip.ts`
- `apps/web/src/primitives/contract-drift.test.ts`
- `apps/web/src/primitives/field.ts`
- `apps/web/src/primitives/generated-vocab.ts`
- `apps/web/src/primitives/index.ts`
- `apps/web/src/primitives/item.ts`
- `docs/INDEX.md`
- `docs/design/content.md`
- `docs/design/contract/breakpoints.json`
- `docs/design/contract/buttons.json`
- `docs/design/contract/components.json`
- `docs/design/contract/feedback.json`
- `docs/design/contract/public-intake-allowlist.json`
- `docs/design/contract/relations.json`
- `docs/design/contract/typography.json`
- `docs/design/contract/vocabulary.json`
- `docs/design/invariants-mapping.md`
- `docs/design/public-frame-brief.md`
- `docs/design/screen-brief.md`
- `docs/doc-registry.json`
- `docs/execution-reports/A197-wp-1811-corrective-slice.md`
- `packages/design-tokens/src/contract-expectations.ts`
- `packages/design-tokens/src/index.ts`
- `packages/ui-admin/src/base/reset-and-typography.css`
- `packages/ui-admin/src/bundle.ts`
- `packages/ui-admin/src/routes/editor-reference.css`
- `packages/ui-admin/src/shell/admin-shell-legacy.css`
- `playwright.config.ts`
- `scripts/generate-design-contract.mjs`
- `scripts/verify-design-boundaries`
- `scripts/verify-fast`
- `scripts/verify-ui-guards`
- `tests/e2e/baselines/darwin/account-recovery-codes-1280px-light.png`
- `tests/e2e/baselines/darwin/account-recovery-codes-320px-light.png`
- `tests/e2e/baselines/darwin/account-token-created-1280px-light.png`
- `tests/e2e/baselines/darwin/account-token-created-320px-light.png`
- `tests/e2e/baselines/darwin/account-totp-1280px-light.png`
- `tests/e2e/baselines/darwin/account-totp-320px-light.png`
- `tests/e2e/baselines/darwin/audit-rules-1280px-light.png`
- `tests/e2e/baselines/darwin/audit-rules-320px-light.png`
- `tests/e2e/baselines/darwin/booking-detail-confirmed-1280px-light.png`
- `tests/e2e/baselines/darwin/booking-detail-confirmed-320px-light.png`
- `tests/e2e/baselines/darwin/booking-detail-declined-1280px-light.png`
- `tests/e2e/baselines/darwin/booking-detail-declined-320px-light.png`
- `tests/e2e/baselines/darwin/booking-detail-pending-1280px-light.png`
- `tests/e2e/baselines/darwin/booking-detail-pending-320px-light.png`
- `tests/e2e/baselines/darwin/bookings-list-1280px-light.png`
- `tests/e2e/baselines/darwin/bookings-list-320px-light.png`
- `tests/e2e/baselines/darwin/calibration-1280px-light.png`
- `tests/e2e/baselines/darwin/calibration-320px-light.png`
- `tests/e2e/baselines/darwin/contradictions-found-1280px-light.png`
- `tests/e2e/baselines/darwin/contradictions-found-320px-light.png`
- `tests/e2e/baselines/darwin/editor-columns-inserted-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-columns-inserted-320px-light.png`
- `tests/e2e/baselines/darwin/editor-media-decorative-checked-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-media-decorative-checked-320px-light.png`
- `tests/e2e/baselines/darwin/editor-media-edit-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-media-edit-320px-light.png`
- `tests/e2e/baselines/darwin/editor-media-error-network-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-media-error-network-320px-light.png`
- `tests/e2e/baselines/darwin/editor-media-error-oversize-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-media-error-oversize-320px-light.png`
- `tests/e2e/baselines/darwin/editor-media-error-quota-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-media-error-quota-320px-light.png`
- `tests/e2e/baselines/darwin/editor-media-idle-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-media-idle-320px-light.png`
- `tests/e2e/baselines/darwin/editor-media-inserted-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-media-inserted-320px-light.png`
- `tests/e2e/baselines/darwin/editor-media-uploading-1280px-light.png`
- `tests/e2e/baselines/darwin/editor-media-uploading-320px-light.png`
- `tests/e2e/baselines/darwin/entries-1280px-light.png`
- `tests/e2e/baselines/darwin/entries-320px-light.png`
- `tests/e2e/baselines/darwin/entries-paged-first-1280px-light.png`
- `tests/e2e/baselines/darwin/entries-paged-first-320px-light.png`
- `tests/e2e/baselines/darwin/entries-paged-last-1280px-light.png`
- `tests/e2e/baselines/darwin/entries-paged-last-320px-light.png`
- `tests/e2e/baselines/darwin/entries-paged-middle-1280px-light.png`
- `tests/e2e/baselines/darwin/entries-paged-middle-320px-light.png`
- `tests/e2e/baselines/darwin/gallery-1280px-light.png`
- `tests/e2e/baselines/darwin/gallery-320px-light.png`
- `tests/e2e/baselines/darwin/import-1280px-light.png`
- `tests/e2e/baselines/darwin/import-320px-light.png`
- `tests/e2e/baselines/darwin/import-done-1280px-light.png`
- `tests/e2e/baselines/darwin/import-done-320px-light.png`
- `tests/e2e/baselines/darwin/import-file-errors-1280px-light.png`
- `tests/e2e/baselines/darwin/import-file-errors-320px-light.png`
- `tests/e2e/baselines/darwin/import-plan-1280px-light.png`
- `tests/e2e/baselines/darwin/import-plan-320px-light.png`
- `tests/e2e/baselines/darwin/import-review-1280px-light.png`
- `tests/e2e/baselines/darwin/import-review-320px-light.png`
- `tests/e2e/baselines/darwin/inbox-1280px-light.png`
- `tests/e2e/baselines/darwin/inbox-320px-light.png`
- `tests/e2e/baselines/darwin/media-all-1280px-light.png`
- `tests/e2e/baselines/darwin/media-all-320px-light.png`
- `tests/e2e/baselines/darwin/media-delete-confirm-1280px-light.png`
- `tests/e2e/baselines/darwin/media-delete-confirm-320px-light.png`
- `tests/e2e/baselines/darwin/media-in-use-1280px-light.png`
- `tests/e2e/baselines/darwin/media-in-use-320px-light.png`
- `tests/e2e/baselines/darwin/media-unused-1280px-light.png`
- `tests/e2e/baselines/darwin/media-unused-320px-light.png`
- `tests/e2e/baselines/darwin/pages-1280px-light.png`
- `tests/e2e/baselines/darwin/pages-320px-light.png`
- `tests/e2e/baselines/darwin/public-embed-gate-loaded-1280px-light.png`
- `tests/e2e/baselines/darwin/public-embed-gate-loaded-320px-light.png`
- `tests/e2e/baselines/darwin/public-embed-gate-unloaded-1280px-light.png`
- `tests/e2e/baselines/darwin/public-embed-gate-unloaded-320px-light.png`
- `tests/e2e/baselines/darwin/public-entry-media-1280px-light.png`
- `tests/e2e/baselines/darwin/public-entry-media-320px-light.png`
- `tests/e2e/baselines/darwin/quick-log-1280px-light.png`
- `tests/e2e/baselines/darwin/quick-log-320px-light.png`
- `tests/e2e/baselines/darwin/quick-log-error-1280px-light.png`
- `tests/e2e/baselines/darwin/quick-log-error-320px-light.png`
- `tests/e2e/baselines/darwin/quick-log-saved-1280px-light.png`
- `tests/e2e/baselines/darwin/quick-log-saved-320px-light.png`
- `tests/e2e/baselines/darwin/settings-account-1280px-light.png`
- `tests/e2e/baselines/darwin/settings-account-320px-light.png`
- `tests/e2e/baselines/darwin/settings-answering-1280px-light.png`
- `tests/e2e/baselines/darwin/settings-answering-320px-light.png`
- `tests/e2e/baselines/darwin/settings-appearance-1280px-light.png`
- `tests/e2e/baselines/darwin/settings-appearance-320px-light.png`
- `tests/e2e/baselines/darwin/settings-backups-1280px-light.png`
- `tests/e2e/baselines/darwin/settings-backups-320px-light.png`
- `tests/e2e/baselines/darwin/settings-index-1280px-light.png`
- `tests/e2e/baselines/darwin/settings-index-320px-light.png`
- `tests/e2e/baselines/darwin/settings-storage-1280px-light.png`
- `tests/e2e/baselines/darwin/settings-storage-320px-light.png`
- `tests/e2e/baselines/darwin/settings-visibility-1280px-light.png`
- `tests/e2e/baselines/darwin/settings-visibility-320px-light.png`
- `tests/e2e/baselines/darwin/status-1280px-light.png`
- `tests/e2e/baselines/darwin/status-320px-light.png`
- `tests/e2e/baselines/darwin/structure-1280px-light.png`
- `tests/e2e/baselines/darwin/structure-320px-light.png`
- `tests/e2e/baselines/darwin/today-1280px-light.png`
- `tests/e2e/baselines/darwin/today-320px-light.png`
- `tests/e2e/baselines/darwin/today-storage-warning-1280px-light.png`
- `tests/e2e/baselines/darwin/today-storage-warning-320px-light.png`
- `tests/e2e/baselines/darwin/ventures-1280px-light.png`
- `tests/e2e/baselines/darwin/ventures-320px-light.png`
- `tests/e2e/census-helpers.ts`
- `tests/e2e/wp17-manifest.ts`
- `tests/e2e/wp19-0-invariants.spec.ts`
- `tests/e2e/wp19-0-pixel-baselines.spec.ts`

## 5. Register and Backlog Changes

- Registered `L068` (`docs/design/invariants-mapping.md`) and `A198` in `docs/doc-registry.json` and rebuilt `docs/INDEX.md`.
- Recorded 5/10 public `I1/I2` intake entries in `docs/design/contract/public-intake-allowlist.json` for WP-19.1.

## 6. Not Done (Tagged)

None. All `WP-19.0` decisions (`V32`–`V36`) are complete and verified (public `I1/I2` intake items are intentionally out of scope for WP-19.0 and tracked in `docs/design/contract/public-intake-allowlist.json` for `WP-19.1`).

## 7. Changes to Earlier Reports

- None.

## 8. Receipt Gate Self-Validation

```text
node scripts/receipt-check A198 --offline
✓ [HEADER-CHECK] Mandatory headers verified (6/6 present).
✓ [ANCESTOR-CHECK] Evidence SHA '172374182aadabbe8ba5ca37989919bf544bd68b' is an ancestor of HEAD.
✓ [FILES-TOUCHED] Matches git diff a3f845a54bb628478af48394b6bf9206b5d112af..172374182aadabbe8ba5ca37989919bf544bd68b (165 files verified).
✓ [SECTIONS-CHECK] Mandatory sections 1 through 9 verified for A198-wp-19-0-contract-invariants-baselines.md.
🎉 All receipt checks PASSED for A198-wp-19-0-contract-invariants-baselines.md.
```

## 9. Handover Decision
- Decision: RECOMMENDED
- Rule(s): HO-R3
- Receipts since last handover: 182 (A198); work packages since: 2 (WP-18.11, WP-19.0)
- Clean-boundary preconditions: met
- Next action: Merge WP-19.0 PR (all checks green), deliver contact-sheet zip and Section F report, and STOP (await owner review before WP-19.1).
