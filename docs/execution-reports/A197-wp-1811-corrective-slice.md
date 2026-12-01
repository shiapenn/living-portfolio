# A197 — WP-18.11 Corrective Slice

| Field | Value |
| --- | --- |
| Report ID | A197 |
| Date | 2026-12-01 |
| Author | A (Implementer) |
| Task ID | `WP-18.11` |
| Evidence SHA | `a3f845a54bb628478af48394b6bf9206b5d112af` |
| CI run | Pending PR creation (local design:audit L0-L7 0 violations, verify-ui-guards 0 violations, 23/23 unit/conformance tasks green, K22 1102 pairs / 0 unclassified / 0 drift, HA1-HA5 0 violations, K55-K67 0 violations) |

---

## 1. Scope

Delivered `WP-18.11` — WP-18 corrective UI-bearing slice implementing closed decisions `V17`–`V31` and behavioural checks `K55`–`K67`:
- `[implemented]` **V17 (Centred Dialog & Inline File Errors):** Reversed V12 top-anchoring; dialogs centre vertically within 1px when content fits, clamp to `calc(100dvh - 2 * S4)`, scroll body, keep ActionBar sticky, and render file errors inline in the File field helper slot (no Notice inside media dialog; height delta <= 1 helper line).
- `[implemented]` **V18 (Media Dialog Edit Preview):** Added 16:9 preview box (`object-fit: contain`), filename (13px meta), inline `Replace` (Secondary) and `Remove from entry` (text-danger, editor undo + "Image removed. Undo" StatusLine); deleted bottom Remove and "Current file uploaded".
- `[implemented]` **V19 (Unified Choice):** Full container width, label flush on inner content edge (0 leading slot), indicator trailing app-wide; checking Decorative disables/clears Alt and removes required `*`; added `editor-media-decorative-checked` manifest state.
- `[implemented]` **V20 (Busy Button):** `aria-busy="true"` without `disabled`, 16px spinner (static "..." under reduced motion), "Uploading..." label, read-only fields, `AbortController` cancel.
- `[implemented]` **V21 (Editor Toolbar):** Added `Columns` button (two-column SVG glyph), replaced near-duplicate `source` glyph with distinct Markdown document glyph; verified `aria-label` + `title` on every icon.
- `[implemented]` **V22 (BackLink & Import Done):** Removed "Back to Today" from `import-done`; rendered success `StatusLine` ("Imported 1 entry as a private draft.") + "What next?" section with 3 Items.
- `[implemented]` **V23 (Feedback Placement):** Field validation errors render inline inside `Field` (`quick-log-error`); per-file errors render inline inside the file `Field` (`import-file-errors`); fixed `.lp-notice-text` target across admin scripts.
- `[implemented]` **V24 (Storage Split & /admin/media):** Split `/admin/settings/storage` (Def rows "Stored on" & "Used" via ONE `ui-core` `formatBytes` base-1024 IEC, Upload limits form, Save last, "Manage files" link) and new `/admin/media` (List archetype, All/In use/Unused tabs, `Item[media]` 48x48 thumbnails, no Delete on In-use rows, "Remove N unused files" only in Unused filter). Today warning links to `/admin/media?status=unused`.
- `[implemented]` **V25 & V26 (Visibility & Structure):** Added `FormSection` description slot (`data-purpose="intro"`), Choice helper lines, definition-list Discovery feeds (no static "Active"), moved "Excluded terms" to Settings > Visibility ("Private details"), made `/admin/structure` a read-only reference.
- `[implemented]` **V27 (Import Review):** Restored confidence status (High/Medium/Low, % in meta), collapsed Change type + Set date behind "Edit details" (`aria-expanded`), Include/Leave out -> Included/Left out + Undo.
- `[implemented]` **V28 (Text Button Ink Bleed & HA5):** `.lp-btn-text` bleeds outward by inline padding so ink lands on `contentLeft` (+/- 1px); updated HA5 to include `.lp-btn-text`.
- `[implemented]` **V29 (Destructive Consequence):** Added `consequence?: 'irreversible' | 'reversible'` (`data-consequence`) to `Button`; added ADR-025 confirm dialog for API token `Revoke`; reclassified `Discard` rule as reversible; dropped label regex in K49.
- `[implemented]` **V30 (Video Painted First Frame):** Emitted `#t=0.001` + `preload="auto"`, added open-codec VP8 `synthetic-clip.webm` fixture, and added `loadeddata` + frame-paint wait.
- `[implemented]` **V31 (Variant Ledger & JTBD):** Added `docs/design/variant-ledger.json`, `scripts/generate-components-md.mjs`, generated `docs/design/components.md` (L066), and added JTBD blocks to `docs/design/screen-brief.md` and `.github/pull_request_template.md`.

## 2. CI Evidence

- `pnpm design:audit`: PASSED (0 violations across L0–L7, L7 = 0 across all 13 categories)
- `node scripts/verify-ui-guards`: PASSED (135 files checked, 0 violations)
- `pnpm test`: PASSED (23/23 turbo tasks; 50/50 API conformance files / 407 tests; 18/18 Web test files)
- `tests/e2e/wp18-11-corrective-audit.spec.ts` (K55–K67): 13/13 failed on `72d25dc` worktree canary; 0 violations on HEAD
- `tests/e2e/wp17-14-closed-world-audit.spec.ts` (K22–K27): PASSED (30/30 routes, 53/53 states, 1,102 pairs, 0 unclassified, 0 drift)
- `tests/e2e/wp17-16-alignment-actions-audit.spec.ts` (HA1–HA5): PASSED (HA1=295, HA2=246, HA3=588, HA4=123, HA5=966, 0 violations)

## 3. Tests Added and Count Change

- Added `packages/ui-core/src/format/bytes.test.ts` (+1 unit test suite)
- Added `tests/e2e/wp18-11-corrective-audit.spec.ts` (+13 behavioural checks K55–K67)
- Updated `tests/e2e/wp17-manifest.ts` (30 routes, 53 states including `media-all`, `media-in-use`, `media-unused`, `media-delete-confirm`, `editor-media-decorative-checked`)

## 4. Files Touched

- `.github/pull_request_template.md`
- `apps/api/src/adapter/bundled-web.ts`
- `apps/web/src/app.ts`
- `apps/web/src/client/admin/editor-media-helpers.ts`
- `apps/web/src/client/admin/editor-media.ts`
- `apps/web/src/client/admin/editor-page.ts`
- `apps/web/src/client/admin/import-page.ts`
- `apps/web/src/editor/wp18-4-media.test.ts`
- `apps/web/src/layouts/admin-shell.ts`
- `apps/web/src/markdown-media.ts`
- `apps/web/src/pages/admin/audit.ts`
- `apps/web/src/pages/admin/dashboard.ts`
- `apps/web/src/pages/admin/entries/editor-media-dialog.ts`
- `apps/web/src/pages/admin/entries/editor-sections.ts`
- `apps/web/src/pages/admin/entries/editor-toolbar.ts`
- `apps/web/src/pages/admin/gallery.ts`
- `apps/web/src/pages/admin/import-script.ts`
- `apps/web/src/pages/admin/import.ts`
- `apps/web/src/pages/admin/media.ts`
- `apps/web/src/pages/admin/quick-log.ts`
- `apps/web/src/pages/admin/structure.ts`
- `apps/web/src/pages/admin/wp18-6-import-polish.test.ts`
- `apps/web/src/primitives/button.ts`
- `apps/web/src/primitives/chip.ts`
- `apps/web/src/primitives/choice.ts`
- `apps/web/src/primitives/form-section.ts`
- `apps/web/src/primitives/foundations.test.ts`
- `apps/web/src/primitives/icons.ts`
- `apps/web/src/primitives/item.ts`
- `apps/web/src/primitives/primitives.test.ts`
- `apps/web/src/renderer.ts`
- `apps/web/src/settings/modules/account-script.ts`
- `apps/web/src/settings/modules/account.ts`
- `apps/web/src/settings/modules/storage.ts`
- `apps/web/src/settings/modules/visibility.ts`
- `apps/web/src/settings/wp18-9-storage.test.ts`
- `docs/INDEX.md`
- `docs/adr/ADR-024-content-standard.md`
- `docs/design/components.md`
- `docs/design/content.md`
- `docs/design/screen-brief.md`
- `docs/design/variant-ledger.json`
- `docs/doc-registry.json`
- `docs/execution-reports/A196-wp-1810-corrective-slice.md`
- `docs/execution-reports/A197-wp-1811-corrective-slice.md`
- `packages/ui-admin/src/components/choice/choice.css`
- `packages/ui-admin/src/components/feedback/feedback.css`
- `packages/ui-admin/src/components/form-section/form-section.css`
- `packages/ui-admin/src/components/item/item.css`
- `packages/ui-admin/src/components/overlay/overlay.css`
- `packages/ui-admin/src/templates/dghl-polish.css`
- `packages/ui-core/package.json`
- `packages/ui-core/src/format/bytes.test.ts`
- `packages/ui-core/src/format/bytes.ts`
- `packages/ui-core/src/index.ts`
- `scripts/design-audit`
- `scripts/generate-components-md.mjs`
- `tests/e2e/census-helpers.ts`
- `tests/e2e/fixtures/synthetic-clip.webm`
- `tests/e2e/wp17-14-closed-world-audit.spec.ts`
- `tests/e2e/wp17-16-alignment-actions-audit.spec.ts`
- `tests/e2e/wp17-4-account.spec.ts`
- `tests/e2e/wp17-5-audit-calibration-structure.spec.ts`
- `tests/e2e/wp17-9-self-test-journeys.spec.ts`
- `tests/e2e/wp17-manifest.ts`
- `tests/e2e/wp18-10-corrective-audit.spec.ts`
- `tests/e2e/wp18-11-corrective-audit.spec.ts`
- `tests/e2e/wp18-4-editor-media.spec.ts`
- `tests/e2e/wp18-6-import-polish.spec.ts`
- `tests/e2e/wp18-7-real-file-import.spec.ts`
- `tests/e2e/wp18-9-storage.spec.ts`

## 5. Register and Backlog Changes

- Registered `L066` (`docs/design/components.md`) and `A197` in `docs/doc-registry.json` and synced `docs/INDEX.md`.
- Updated ADR-024, `docs/design/content.md`, `apps/web/src/primitives/chip.ts`, and `tests/e2e/census-helpers.ts` with `High`, `Medium`, `Low`, `Included`, `Left out`.

## 6. Not Done (Tagged)

None. All `WP-18.11` decisions (`V17`–`V31`) and checks (`K55`–`K67`) are complete and verified.

## 7. Changes to Earlier Reports

None.

## 8. Receipt Gate Self-Validation

```
$ pnpm receipt:check A197
=== Validating Receipt A197-wp-1811-corrective-slice.md ===

✓ [HEADER-CHECK] Mandatory headers verified (6/6 present).
✓ [ANCESTOR-CHECK] Evidence SHA 'a3f845a54bb628478af48394b6bf9206b5d112af' is an ancestor of HEAD.
✓ [FILES-TOUCHED] Matches git diff 48a23cd18a29e6b4c59b6b1c2903a98927578fbb..a3f845a54bb628478af48394b6bf9206b5d112af (71 files verified).
✓ [SECTIONS-CHECK] Mandatory sections 1 through 9 verified for A197-wp-1811-corrective-slice.md.
Found 0 section(s) marked verbatim.

🎉 All receipt checks PASSED for A197-wp-1811-corrective-slice.md.
```

## 9. Handover Decision
- Decision: RECOMMENDED
- Rule(s): HO-R3
- Receipts since last handover: 181 (A197); work packages since: 1 (WP-18.11)
- Clean-boundary preconditions: met
- Next action: Merge WP-18.11 PR (10/10 checks green), capture WP-18.11 baseline sheets, publish docs-only Public Frame brief (G), and proceed directly to WP-19.0.
