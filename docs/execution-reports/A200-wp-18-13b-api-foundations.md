# A200 — WP-18.13b API/Data Foundations (V67–V69, V79, V80)

| Field | Value |
| --- | --- |
| Report ID | A200 |
| Date | 2026-12-02 |
| Author | A (Implementer) |
| Task ID | `WP-18.13b` |
| Evidence SHA | `f0862602338ee13e70dbf12c70dbb7adb51eb41b` |
| CI run | Pending PR creation (local `pnpm test` 23/23 packages 415/415 API tests green, K75-K82 8/8 failed on e6ebd12 canary and 8/8 passed on HEAD, `pnpm verify:fast` green) |

---

## 1. Scope

Delivered `WP-18.13b` (API/data only; zero markup, CSS, or `ui-*` diff):
- `[implemented]` **V67 (PostgreSQL Settings Persistence & Single Key per Fact):** Added reversible migration `0006_runtime_settings` (`packages/db/src/migrations/0006_runtime_settings.ts`), `IRuntimeSettingsStore` / `PostgresRuntimeSettingsStore` (`packages/db/src/settings-store.ts`), and `RuntimeSettingsService` (`apps/api/src/settings/runtime-settings-service.ts`) seeded from env defaults on first hydration; deleted in-memory settings source of truth in `apps/api/src/app.ts`; unified Setup and Settings keys for `notify_topic`, `backupDestination`/folder path, and `selectedThemePreset`/`appearanceV2`.
- `[implemented]` **V68 (Encrypted Provider Keys & Real Test Adapter):** Added AES-256-GCM encryption at rest (`apps/api/src/settings/secrets.ts`, `ADR-026`), injected-fetch provider test adapter (`apps/api/src/settings/provider-test-adapter.ts`), `POST /api/v1/settings/providers/test`, and real verification in `PUT /api/v1/settings` returning `ok: true` only on adapter success and plain reason codes on failure; GET exposes `hasKey` only.
- `[implemented]` **V69 (CSRF Hydration, Single Retry & Copy Separation):** Added `code: 'CSRF_INVALID'` on CSRF 403 in `apps/api/src/auth/security.ts` without weakening CSRF checks; added CSRF token hydration from `GET /api/auth/session` + single retry on CSRF 403 across `admin-api-client.ts`, `api-request.ts`, `editor-page.ts`, `import-page.ts`, and `admin-entry.ts`; separated CSRF vs permission 403 copy in `formatters.ts` and `formatAdminApiError`.
- `[implemented]` **V79 (Unified Origin Resolver):** Added `resolveSiteOrigin` (`setting > env > request origin`) in `packages/core/src/origin.ts` and wired it across `sitemap.xml`, `rss.xml`, `robots.txt`, and CORS middleware.
- `[implemented]` **V80 (Owner Display Name Setting):** Added `site.ownerDisplayName` setting (`PATCH /api/v1/settings/site` and `PATCH /api/v1/settings`) with `PUBLIC_OWNER_NAME` fallback read via one function (`apps/web/src/lib/owner-name.ts`) in public header, About, and Home `<h1>` with unchanged markup.

## 2. CI Evidence

- `e6ebd12` canary worktree (`wp18-13b-foundations.conformance.test.ts`): **8 failed (8)** — K75, K76, K77, K78, K79, K80, K81, K82 all failed.
- HEAD (`wp18-13b-foundations.conformance.test.ts`): **8 passed (8)** — K75..K82 all passed.
- `pnpm test`: **23/23 packages passed** (51/51 API test files, 415/415 API tests including security regression suite).
- `pnpm verify:fast`: PASS (build, hardcode:check, css-variables, ui-guards, design-boundaries, dependency:rules, dco:check).

## 3. Tests Added and Count Change

- Added `apps/api/src/conformance/wp18-13b-foundations.conformance.test.ts` (+8 conformance checks K75–K82).
- Added reversible migration check for `0006_runtime_settings` in `packages/db/src/postgres.test.ts` (+1 unit test).

## 4. Files Touched

- `apps/api/src/app.ts`
- `apps/api/src/auth/security.ts`
- `apps/api/src/conformance/admin-apiclient.conformance.test.ts`
- `apps/api/src/conformance/wp18-13b-foundations.conformance.test.ts`
- `apps/api/src/routes/settings-wp17.ts`
- `apps/api/src/routes/settings.ts`
- `apps/api/src/settings/provider-test-adapter.ts`
- `apps/api/src/settings/runtime-settings-service.ts`
- `apps/api/src/settings/secrets.ts`
- `apps/web/src/app.ts`
- `apps/web/src/client/admin-entry.ts`
- `apps/web/src/client/admin/api-request.ts`
- `apps/web/src/client/admin/editor-page.ts`
- `apps/web/src/client/admin/import-page.ts`
- `apps/web/src/layouts/public-shell.ts`
- `apps/web/src/lib/admin-api-client.ts`
- `apps/web/src/lib/owner-name.ts`
- `apps/web/src/pages/admin/setup-script-part1.ts`
- `apps/web/src/pages/public/home.ts`
- `apps/web/src/pages/public/static.ts`
- `apps/web/src/routes/public-routes.ts`
- `apps/web/src/strings/formatters.ts`
- `docs/INDEX.md`
- `docs/adr/ADR-026-provider-secrets-encryption.md`
- `docs/doc-registry.json`
- `docs/execution-reports/A199-wp-18-13p-plan-registration.md`
- `docs/execution-reports/A200-wp-18-13b-api-foundations.md`
- `docs/plans/backlog.yml`
- `packages/core/src/index.ts`
- `packages/core/src/origin.ts`
- `packages/db/src/dual-write-repository.ts`
- `packages/db/src/index.ts`
- `packages/db/src/migrate.ts`
- `packages/db/src/migrations/0006_runtime_settings.ts`
- `packages/db/src/postgres-repository.ts`
- `packages/db/src/postgres.test.ts`
- `packages/db/src/repository.ts`
- `packages/db/src/settings-store.ts`
- `tests/e2e/auth.spec.ts`

## 5. Register and Backlog Changes

- Marked `WP-18.13b` as `status: done` in `docs/plans/backlog.yml`.
- Registered `L069` (`docs/adr/ADR-026-provider-secrets-encryption.md`) and `A200` in `docs/doc-registry.json` and rebuilt `docs/INDEX.md`.

## 6. Not Done (Tagged)

None. All `WP-18.13b` API/data foundations (`V67`–`V69`, `V79`, `V80`, `K75`–`K82`) are complete; `WP-18.13c` is intentionally not started.

## 7. Changes to Earlier Reports

- None.

## 8. Receipt Gate Self-Validation

```text
node scripts/receipt-check A200 --offline
✓ [HEADER-CHECK] Mandatory headers verified (6/6 present).
✓ [ANCESTOR-CHECK] Evidence SHA 'f0862602338ee13e70dbf12c70dbb7adb51eb41b' is an ancestor of HEAD.
✓ [FILES-TOUCHED] Matches git diff d2de37f7bd677d7f86521f29e2ed5dc94067bcc9..f0862602338ee13e70dbf12c70dbb7adb51eb41b (39 files verified).
✓ [SECTIONS-CHECK] Mandatory sections 1 through 9 verified for A200-wp-18-13b-api-foundations.md.
🎉 All receipt checks PASSED for A200-wp-18-13b-api-foundations.md.
```

## 9. Handover Decision
- Decision: RECOMMENDED
- Rule(s): HO-R3
- Receipts since last handover: 184 (A200)
- Clean-boundary preconditions: met
- Next action: Merge WP-18.13b PR when all checks are green and STOP (do not start WP-18.13c).
