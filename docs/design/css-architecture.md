---
doc_id: L070
doc_class: L
title: CSS Architecture Contract (V83)
status: active
owner: Engineering
created: 2026-12-02
updated: 2026-12-02
---

# CSS Architecture Contract (`V83`)

## 1. Layer Order

The canonical CSS cascade layer order is declared **once** in the shared bundle entry (`packages/ui-core/src/layers.css`):

```css
@layer reset, tokens, base, primitives, components, patterns, templates, pages, utilities, user-theme;
```

- Every CSS file in `packages/design-tokens`, `packages/ui-core`, `packages/ui-admin`, and `packages/ui-public` must declare its rules inside its assigned `@layer` block.
- No CSS file other than `packages/ui-core/src/layers.css` may redeclare the layer order statement.

## 2. File Ownership

| Layer | Directory / Scope | Allowed Selectors |
| --- | --- | --- |
| `reset` | `ui-admin/src/base/*` | Element resets (`*`, `html`, `body`, etc.) |
| `tokens` | `packages/design-tokens/src/*` | `:root`, `[data-theme="dark"]`, custom properties |
| `base` | `ui-admin/src/base/*`, `ui-core/src/primitives/accessibility/*` | Bare element defaults (`h1`–`h6`, `a`, `p`, `code`, `button`, etc.) |
| `primitives` | `ui-admin/src/primitives/*`, `ui-core/src/primitives/*` | Own primitive classes and documented `[data-slot]` hooks |
| `components` | `ui-admin/src/components/*`, `ui-public/src/components/*` | Own component classes (e.g. `.lp-choice*` inside `choice.css`) or documented `[data-slot]`s; **never** another component's classes |
| `patterns` | `ui-admin/src/patterns/*` | Pattern composition classes only |
| `templates` | `ui-admin/src/templates/*`, `ui-admin/src/shell/*` | Shell & template layout regions |
| `pages` | `ui-admin/src/routes/*` | Route-scoped overrides; never cross-component overrides |
| `utilities` | Utility helpers | Single-purpose utility classes |
| `user-theme` | Runtime accent / theme pack overrides | Token overrides only |

## 3. Specificity Budget & `!important`

- Maximum selector specificity is **`(0, 2, 0)`** (at most two class/attribute/pseudo-class selectors, zero ID selectors `#...`).
- **`!important` is forbidden.**
- Legacy exemptions are tracked in the shrinking-only allowlist (cap `<= 10` entries, each with a documented reason) and in the ratchet baseline `docs/design/css-baseline.json`.

## 4. State Rule (Native & ARIA First)

- Do **not** bake server-side or JS-toggled `.is-*` state classes (such as `.is-selected`, `.is-active`, `.is-open`, `.is-disabled`, `.is-checked`, `.is-expanded`) where a native CSS pseudo-class or ARIA attribute exists:
  - Selection: `:has(:checked)`, `:checked`, `[aria-selected="true"]`
  - Current / active route: `[aria-current="page"]`
  - Open / expanded: `[open]`, `[aria-expanded="true"]`
  - Disabled / busy / invalid: `:disabled`, `[aria-disabled="true"]`, `[aria-busy="true"]`, `[aria-invalid="true"]`

## 5. Overlay Z-Index Ladder

Literal numeric `z-index` values (other than `0` or `auto`) are forbidden in component/shell/route CSS. Every stacking layer must reference a ladder token from `packages/design-tokens`:

| Tier | Token | Value | Consumers |
| --- | --- | --- | --- |
| Sticky | `--z-sticky` | `200` | Sticky headers, sticky footers, staging banner |
| Drawer | `--z-drawer` | `400` | Side drawers, inspector drawers, mobile nav sheet |
| Popover | `--z-popover` | `500` | Popovers, menus, launcher, slash menu, format bar |
| Modal | `--z-modal` | `600` | Modal dialogs (media dialog, publish dialog, confirm dialog) |
| Toast | `--z-toast` | `700` | Toast notification region |
| Skip link | `--z-skip-link` | `1000` | Skip-to-main-content link |

No two overlay families may share a numeric z-index value.

## 6. Ratchet Enforcement

`scripts/verify-css-architecture` enforces rules `(a)`–`(f)` across all source CSS files against `docs/design/css-baseline.json`:
- `(a)` `layer-order-and-wrapping`: single layer-order declaration in `layers.css` and all rules inside an `@layer`.
- `(b)` `no-bare-element-outside-base`: no bare element selectors outside `reset`/`base`.
- `(c)` `component-ownership`: component CSS files may style only their own class family or `[data-slot]`.
- `(d)` `specificity-and-important`: specificity `<= (0,2,0)` and zero `!important`.
- `(e)` `no-baked-is-state`: no `.is-*` state classes where native/ARIA equivalents exist.
- `(f)` `no-literal-z-index`: no literal `z-index` values; use `--z-*` tokens.

Violation counts per rule may only go down or stay equal; introducing any new violation fails CI.

## 7. How to Add a Component Checklist

1. **Contract first:** Register the component, variants, slots, and tokens in `docs/design/contract/*.json` and `docs/design/variant-ledger.json`, then run `node scripts/generate-design-contract.mjs` and `pnpm design:audit`.
2. **Create file in the right layer:** Place CSS in `packages/ui-admin/src/components/<name>/<name>.css` (or `ui-core`/`ui-public`) wrapped in `@layer components { ... }`.
3. **Scope selectors strictly:** Prefix all classes with your component's class family (e.g. `.lp-toast*`) or documented `[data-slot="..."]`. Keep specificity `<= (0,2,0)` with zero `#id` selectors and zero `!important`.
4. **Use native/ARIA states:** Style interactive states with `:hover`, `:focus-visible`, `:has(:checked)`, `[aria-expanded="true"]`, `[aria-invalid="true"]`, `[aria-busy="true"]`—never `.is-*`.
5. **Use tokens exclusively:** Reference `--space-*`, `--color-*`, `--radius-*`, `--z-*`, and `--dur-*` tokens—never raw hex, literal `z-index`, or magic pixel spacing.
6. **Verify before commit:** Run `node scripts/verify-css-architecture`, `pnpm verify:css-variables`, `pnpm design:audit`, and `pnpm verify:fast`.
