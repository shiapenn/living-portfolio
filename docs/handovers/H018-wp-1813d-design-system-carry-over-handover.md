# H018 — WP-18.13d design-system carry-over handover

| Field | Value |
| --- | --- |
| Handover ID | `H018` |
| Date | 2026-12-06 |
| Author | A (Implementer) |
| Supersedes | H017 |
| Evidence SHA (on `main`) | `eccf87581eb838a071fb20a19e7a9fb63c7af30e` |
| CI runs for that SHA | 46947348568 (Secret Scan, success) / 46947348800 (CI & Audit Conformance Gate push; PR #304 merge checks green) |
| Receipts covered | A115 through A202 |
| Phase closed | WP-18.13d Design-System Carry-Over (PR #304, A202) |
| Phase next | WP-18.13e Setup and Import journeys, then WP-19.1b Public frame |

**Start prompt (give this to the new session):**

> You are taking over the Living Portfolio implementation. Read `docs/handovers/H018-wp-1813d-design-system-carry-over-handover.md`, then `docs/plans/execution-protocol.md`, and nothing else. Do not explore the repo. Run `pnpm handover:verify H018`. If any halt condition in section 8 applies, stop and report it to L. Otherwise execute Immediate Next Action 1 in section 4 (`WP-18.13e`). Follow the execution protocol exactly: one task per PR, tests included, merge commits only (`gh pr merge --merge`), receipt as a file, no edits to earlier reports.

## 1. Mission and constitution

- **Objective:** The Living Portfolio is an open-source, self-hosted dynamic professional identity system providing proof-first claims, query-guided interactive answers, NDA-safe confidential redaction, and multi-tier AI responses without vendor or domain lock-in.
- **Non-negotiables:** zero-hardcoded (no owner names, vendors or sample clients in code; `@living-portfolio/config` or runtime data only); decoupled (web and API separated by `/api/v1`); self-hostable (every gate is a repo script); honesty invariant (UI never claims unmeasured status); every receipt statement carries a status tag (`[implemented]`, `[partial]`, `[simulated]`, `[not-started]`).
- **Toolchain:** Node 22.x, pnpm 12.14.0, Vitest 4.1.12, Playwright 1.64.1, Turbo 2.4.4, TypeScript 5.7.3.
- **Authority:** A implements; L reviews and closes gates; owner decides governance. L released `WP-18.13e` and `WP-19.1b` (`V87`, `2026-12-06`). Stop after `WP-19.1b` is merged; do not start `WP-18.14a`.

## 2. Source-of-truth map

| Topic | Where | How to query |
| --- | --- | --- |
| Product spec | `docs/spec/The_Living_Portfolio_Open_Source_Spec.md` | Read by section number only |
| UX audit findings | `docs/audits/2026-11-06-ux-specification-audit/report.md` | Parts 2, 3, 3b by finding ID (`AUD-2026-11-06`) |
| Finding register | `docs/audits/register.yml` | `node scripts/handover-facts` and `pnpm audit:check` |
| Work plan & backlog | `docs/plans/backlog.yml`, `docs/plans/P004-ux-remediation-work-packages.md` | `pnpm backlog:next` |
| Public frame brief | `docs/design/public-frame-brief.md` | Closed decisions V61–V64, V71, V96–V97 |
| Task protocol | `docs/plans/execution-protocol.md` | Read in full |
| Latest receipts | `docs/execution-reports/` | `docs/INDEX.md` |

## 3. Phase ledger

- **Completed:**
  - WP-1..WP-16: Core controls, persistence, governance, design system, admin shell, entries, inbox (`H017`, `dff335a`).
  - WP-17..WP-18.12: Settings modules, authoring canvas, media API, columns directive, real file import, Quick Log, Storage settings, and Linux pixel baselines (`A115`–`A197`).
  - WP-19.0 & WP-19.1a: Unified design framework (`ADR-023`), shared `ui-core`, public shell with Time rail & Ask panels (`A198`, PR #300).
  - WP-18.13p..WP-18.13d: Plan registration (`A199`), API/settings/crypto foundations (`A200`), CSS/test/secrets hygiene & ratchets (`A201`), design-system carry-over (`A202`, `eccf875`).
- **Current phase:** `WP-18.13e` (Setup and Import journeys, including 13d fix-forward). **Definition of done:** K101–K116 & I7b green, CI green, contact sheets zip delivered, PR merged.
- **Next phases:**
  - `WP-19.1b`: Public frame completion (`V61`–`V64`, `V71`, `V96`–`V97`, `UX-44`), K117–K125 green, contact sheets zip delivered, PR merged.
  - Stop after `WP-19.1b` merge; do not start `WP-18.14a` until released.

## 4. Active workspace

- **Git:** `main` at `eccf87581eb838a071fb20a19e7a9fb63c7af30e`; open PRs: dependabot `#295`, `#265` only; working tree: clean; branches holding unmerged work: none.
- **Next task:** `WP-18.13e`: 13d fix-forward (`K101`–`K105`, `I7b`) + Setup and Import journeys (`K106`–`K116`). Receipt number to use: `A203`.
- **Hot files (at most 7):**
  1. `apps/web/src/pages/admin/setup.ts`: 6-step Setup wizard (Steps 1–6 progressive reveal, owner name, optional URL, theme preview).
  2. `apps/web/src/pages/admin/import.ts`: 2-step Import journey (Add material, Review, Done).
  3. `apps/web/src/client/admin/toast.ts`: Toast placement, Dismiss-on-danger only, plain error copy (`V90`).
  4. `tests/e2e/wp17-manifest.ts`: Admin manifest states and preconditions (`V91`).
  5. `apps/web/src/layouts/public-shell.ts`: Public frame header, footer, full-height panels (`WP-19.1b`).
  6. `docs/design/public-frame-brief.md`: Public frame specification (`V61`–`V64`, `V96`–`V97`).
- **Immediate next actions (ordered, at most 7):**
  1. Branch `feat/wp-18-13e-setup-import` from `main`, land 13d fix-forward commit with canaries `K101`–`K105` and `I7b`, then implement `WP-18.13e` (`K106`–`K116`), capture contact sheets, open PR with `update-baselines` label, and merge when green.
  2. Branch `feat/wp-19-1b-public-frame` from updated `main`, implement `WP-19.1b` (`K117`–`K125`, `UX-44`), capture contact sheets, open PR, and merge when green.
- **Pending decisions:** none.

## 5. Findings and backlog snapshot

- **Register counts (local, `node scripts/handover-facts`):** 267 fixed, 40 partial, 34 open (P0: 1, P1: 17, P2: 15; Total: 341).
- **Open P0 findings:**
  - `20261106-UX-27`: Wizard steps 2 to 6 persist nothing: hosting preset, domain, notifications, backup destination, age key, and theme are dropped [partial]
  - `20261106-UX-43`: Editor results written to banner at top of page away from action, with no auto-scroll, focus move, or list refresh [partial]
  - `20261106-UX-44`: Time travel drops entries revised after chosen date from list pages and timeline due to current-revision only filtering [open]
- **Next five backlog items:** `WP-18.13e`, `WP-19.1b`, `WP-18.14a`, `WP-18.14b`, `WP-18.14c`.

## 6. Decisions and pitfalls

- **Decisions (at most 10):**
  - 2026-12-06: L released `WP-18.13e` and `WP-19.1b` (`V87`); stop after `WP-19.1b` merge. Reason: bounded two-WP delivery with L-review gates. Where: `docs/plans/backlog.yml`.
  - 2026-11-08: Merge commits only (`gh pr merge --merge`) on `main`. Reason: preserve receipt `Evidence SHA` ancestry. Where: `docs/plans/execution-protocol.md`.
- **Pitfalls and dead ends (at most 10):**
  - Never edit earlier receipts (`A001`–`A202`) or handovers (`H001`–`H017`). Because: immutability enforced by `receipt:check` and `docs:check`. See: `docs/plans/P001-iterative-agent-handover-protocol.md`.
  - Never add to `docs/audits/ui-guard-allowlist.json` or increase CSS baseline counts. Because: ratchets are shrinking-only. See: `docs/design/css-architecture.md`.
- **Accepted technical debt (do not fix unprompted):** `20261106-UX-40` deferred on record to `WP-19.x` post-GFE (`docs/audits/register.yml`).

## 7. Verification harness

| Check | Command | Expected baseline (source) |
| --- | --- | --- |
| Full gate suite | `pnpm verify` | all gates pass (local & CI) |
| Unit and conformance tests | `pnpm test` | 23/23 turbo tasks pass (local, A202) |
| Design audit | `pnpm design:audit` | 0 violations across L0–L7 (local, A202) |
| Receipt check | `pnpm receipt:check A202` | passes |
| Docs check | `pnpm docs:check` | passes |
| Handover verify | `pnpm handover:verify H018` | passes |
| CI log retrieval | `gh run view <run-id> --log` | needs `gh auth status` logged in |

Fresh-clone procedure for gate sign-off: `pnpm install --frozen-lockfile && pnpm verify && pnpm test && pnpm design:audit`.

## 8. Entry halt conditions and exit checklist

**Halt and report to L (change nothing) if:**
1. `origin/main` differs from the Evidence SHA by anything other than docs-only commits.
2. `pnpm verify` or the baseline in section 7 does not match.
3. CI on `main` is red for an unexplained non-flaky failure.
4. A pending decision in section 4 blocks Immediate Next Action 1.
5. A path, SHA or command cited here does not exist.

**Exit checklist for the next handover:** preconditions in IAHP section 4 met; Evidence SHA and CI runs recorded; sections derived, not narrated; resolved items deleted; `pnpm handover:check` passes; docs-only PR merged with merge commit; start prompt printed; session stopped.
