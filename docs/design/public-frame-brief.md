# Public Frame Brief (Deliverable G — Docs Only)

> **Status:** Design brief only — **no public UI changes** are made in this document or in WP-19.0.
> **Authority:** `docs/spec/The_Living_Portfolio_Open_Source_Spec.md` as amended by `docs/audits/2026-11-06-ux-specification-audit/report.md` (§5.4, §6.1, §6.11, §7.10). Where the owner's summary and the specification differ, **the specification wins** and each difference is noted explicitly below.

---

## 1. Verbatim Specification Definitions (Timeline & Ask)

### From `docs/audits/2026-11-06-ux-specification-audit/report.md` §5.4.2 (L749–L755)

> | ID | Spec location | Amendment | Applied by |
> | --- | --- | --- | --- |
> | A-01 | §12.6 Home nav, §5.1 | Main navigation becomes About, Work, Writing, Build, with a Book call to action and theme and RSS icons | WP-19.2 |
> | A-02 | §5.1 L247–L248 | `/timeline` and `/ask` pages are retired; the Timeline becomes a left **time rail** and Ask a right **conversation panel** on every page. Answer permalinks under `/ask/status/` stay | WP-19.3 to WP-19.6 |
> | A-03 | §5.1 | `/now`, `/about` and `/uses` become sections of About; the old URLs redirect to anchors | WP-19.2 |
> | A-07 | §12.10 Theme contract | Adds a Frame contract: header, ownerBar, timelineRail, main, askPanel, footer; Home slots become statement, featured, recent | WP-19.3 |

### From `docs/audits/2026-11-06-ux-specification-audit/report.md` §5.4.4 (L775)

> The owner is right that a bare `/ask` page and a bare `/timeline` page serve no visitor job beyond a link, and that Ask means different things on a page (about this) and on Home (about everything), as does the timeline. I withdraw my request to keep them. To avoid losing what those pages gave: `/ask` and `/ask?q=…` redirect to Home with the panel open and the question filled; `/timeline` redirects to Home with the rail open; `/ask/status/:token` stays because escalation emails and alerts link to it; both are removed from the sitemap; the time rail includes a **text-equivalent list view** (spec §12.8); panels are landmarks with a visible control, keyboard access and focus return. No-script visitors still read every page; they lose Ask and time travel, which already require script.

### From `docs/audits/2026-11-06-ux-specification-audit/report.md` §5.4.5 (L779–L787)

> The owner finds "left vertical drawer" and "right retractable panel" indistinct. They are different things, so they now have different names. **Story** is the main region: the author's first-person account. **Time rail** (left) is an instrument: it changes *when* the story is read and carries no content of its own. **Conversation panel** (right) is the visitor's second-person dialogue with the author. All three sit on one plane and push each other aside (extrude). Where width forces an overlay, **the conversation panel is raised above the Story and the time rail**, as the owner suggests; the time rail and the Story share the lower plane.
>
> Voice follows the names: Story copy is first person; the panel addresses the visitor as "you" and labels automated answers in the author's first person (A-09).

### From `docs/audits/2026-11-06-ux-specification-audit/report.md` §6.11 (L963)

```text
**Public frame.** Three regions on one plane: **time rail** (left), **Story** (centre), **conversation panel** (right). Navigation is About, Work, Writing, Build, a Book call to action, and theme and RSS icons. State lives in the URL: `as_of=YYYY-MM` (or a full date), `ask=1` with an optional `q`, and `timeline=1`. `/ask` and `/timeline` redirect to Home with the panel or rail open; `/ask/status/:token` remains. The rail is collapsed to a 48 px handle that shows "Now", opens to about 280 px, shows the vertical strata timeline with a text-equivalent list view, and offers **Return to now**. The panel opens to about 380 px, shows its scope ("About this entry" or "About everything", switchable) and its date ("As of March 2023"), and follows the spec's Ask widget states and AI disclosure. Panel state persists across navigation through `sessionStorage` plus the URL flag. At 1280 px and above both can be open and push the Story; from 1024 to 1279 px one opens at a time and the Story never falls under 640 px; below 1024 px they are sheets, with the panel highest (5.4.5). **Performance:** reading pages stay within about 70 KB of gzipped JavaScript (spec §12.5); rail and panel code loads on first open.
```

### Spec-vs-Summary Precedence Notes
1. **Push vs overlay breakpoints:** The prompt summary states "Panels push content at >= 1024 and overlay below it." The governing spec (§5.4.5 & §6.11) specifies a three-tier rule: at wide desktop (`>= 1280`), both panels can be open simultaneously and push the Story; at medium desktop (`1024` to `1279`), only one panel opens at a time (opening the second collapses the first) and pushes the Story while guaranteeing the Story column never falls below its minimum reading width; below `1024`, both become overlay sheets with the Conversation panel elevated above the Time rail and Story. **The spec rule wins.**
2. **Region naming:** The spec names the three regions **Time rail** (left), **Story** (centre), and **Conversation panel** (right) rather than generic "Timeline panel" / "Ask panel". **The spec names win.**

---

## 2. As-Built vs Specification Gap Table

| Area | As-Built (`apps/web/src/layouts/public-shell.ts`) | Specification (`report.md` §5.4 / §6.11) | Gap |
| --- | --- | --- | --- |
| Primary nav links | `Work · Writing · Build · Timeline · Ask` | `About · Work · Writing · Build` + `Book` CTA + `ThemeToggle` icon + `RSS` icon | `About` and `Book` live in footer only; `Timeline` and `Ask` are still primary nav tabs |
| Compact nav (`320`–`768`) | Wrapping horizontal link list inside `.nav-links` | Brand + menu icon + shared theme icon; menu opens destination list; no tabs; Timeline/Ask leave nav | Missing compact menu sheet; horizontal nav wraps awkwardly at compact width |
| Theme toggle | Custom `.theme-toggle-btn` with Unicode `◐`/`☀` + `"Dark theme"` text inside `.nav-links` | Shared `ThemeToggle` icon button (same component & icons as admin) | Duplicated non-shared control with Unicode glyph instead of shared Lucide icon primitive |
| Timeline | Standalone `/timeline` page route | Left **Time rail** on every page, collapsed by default to handle showing `"Now"`, site-wide `as_of` date, text-equivalent list view, `"Return to now"`, `/timeline` redirects to Home with `timeline=1` | No persistent Time rail; no `as_of` revision resolution on list pages (UX-44) |
| Ask | Standalone `/ask` page route | Right **Conversation panel** on every page, collapsed by default, scope switch (`About this entry` / `About everything`), date chip, `sessionStorage` + `ask=1` persistence, `/ask` redirects to Home with panel open (`/ask/status/:token` kept) | No persistent Conversation panel; no cross-page conversation persistence |
| Three-region frame | Single `.site-main` column; no extruding side regions | Three-region grid (`timeRail`, `Story`, `askPanel`) with push (`>= 1280` both, `1024–1279` one at a time) and overlay (`< 1024`, Ask highest), lazy-loaded JS within reading-page budget | Not yet implemented (deferred to WP-19.3..WP-19.6) |
| Public alignment & rhythm | Entry meta offset from content edge, heading-to-content gap near zero, right rail inset inside container | Public grid tokens and vertical/horizontal relations enforced by `I1` / `I2` | Tracked in WP-19.0 allowlist as WP-19.1 intake |

---

## 3. Responsive Proposal (`320` / `768` / `1280` / `1920`)

| Breakpoint | Header & Navigation | Time Rail (Left) | Story (Centre) | Conversation Panel (Right) |
| --- | --- | --- | --- | --- |
| **Compact (`320`)** | Brand + Menu icon button + shared `ThemeToggle` icon button (no tabs). Menu opens destination sheet (`About`, `Work`, `Writing`, `Build`, `Book`, `RSS`). | Collapsed by default; compact handle/trigger opens as overlay sheet (`base + 1` plane). `Esc` closes, focus trap active, focus returns to trigger. | Full 4-column grid with `S4` gutter; reading measure capped at `68ch`. | Collapsed by default; opens as overlay sheet at highest elevation (`--pub-z-conversation`), above Time rail and Story. `Esc` closes, focus trap, focus returns to trigger. |
| **Tablet (`768`)** | Brand + Menu icon + shared `ThemeToggle` icon (or inline links if fitting cleanly); Timeline and Ask remain outside nav. | Collapsed by default; opens as overlay sheet (`< 1024` rule). | 8-column grid with `S4` gutter; reading measure capped at `68ch`. | Collapsed by default; opens as overlay sheet at highest elevation (`< 1024` rule). |
| **Desktop (`1280`)** | Brand + `About · Work · Writing · Build` + `Book` CTA + shared `ThemeToggle` icon + `RSS` icon. | Collapsed by default to narrow handle showing `"Now"`; expands to open rail width and **pushes** Story on the same plane. Both rail and panel may be open simultaneously. | 12-column grid with `S4` gutter; reading measure capped at `68ch`. | Collapsed by default; expands to open panel width and **pushes** Story on the same plane (distinguished by surface tone + hairline). |
| **Wide (`1920`)** | Same as `1280`, aligned to public container max width. | Same as `1280`; both rail and panel can stay open simultaneously without crowding Story. | Centred within public container max width; reading measure capped at `68ch`; right margin rail flush with container right edge. | Same as `1280`; persists open/closed + thread via `sessionStorage` + URL flags (`as_of`, `ask=1`, `timeline=1`). |

**Shared interaction & motion contract:**
- **Transition:** Extrude/overlay transitions use `--lp-motion-duration-base` (`--lp-motion-easing-standard`); reduced motion (`prefers-reduced-motion: reduce`) disables slide/extrude animation immediately.
- **Keyboard & Focus:** `Esc` closes the top-most open overlay sheet; overlay sheets trap Tab focus and return focus to their invoking handle/button on close; pushed desktop regions expose `<aside>` landmarks without trapping focus.
- **Lazy loading:** Time rail and Conversation panel scripts load on first open (or when URL carries `timeline=1` / `ask=1`) so default reading pages stay within the gzipped JS performance budget.

---

## 4. Public Grid Tokens & Public Relations Table

### Public Grid Tokens (`--pub-*`, referencing `--lp-core-*`)
- **Columns:** `--pub-grid-cols-compact: 4` (`< 768`), `--pub-grid-cols-tablet: 8` (`768`–`1279`), `--pub-grid-cols-desktop: 12` (`>= 1280`).
- **Gutter:** `--pub-grid-gutter: var(--lp-space-proximity-5)` (`S4`).
- **Container max width:** `--pub-container-max-w: var(--lp-size-public-container-max)` (aligned with outer header/footer/rail edges).
- **Reading measure:** `--pub-measure-reading: 68ch` (max prose line length for Story body).
- **Region widths:** `--pub-rail-collapsed-w`, `--pub-rail-open-w`, `--pub-panel-open-w`, `--pub-story-min-w`.
- **Elevation / z-index:** `--pub-z-rail-sheet` (base + 1), `--pub-z-conversation` (highest overlay plane).

### Public Vertical & Horizontal Relations Table

| Relation | Tier / Rule | Token | Applies To |
| --- | --- | --- | --- |
| `pub-title -> pub-meta` | `S2` | `--lp-space-proximity-2` | Entry / page `<h1>` to byline/date/reading-time meta row (aligned flush to Story left edge, zero stray offset) |
| `pub-meta -> pub-rule` | `S4` | `--lp-space-proximity-5` | Meta row to horizontal hairline separator before article body |
| `pub-heading -> pub-content` | `S3` | `--lp-space-proximity-4` | Section/article `<h2>`/`<h3>` to first paragraph, list, figure, or input |
| `pub-section -> pub-section` | `S5` | `--lp-space-stack-section-to-section` | Major Story sections (Statement -> Featured -> Recent -> Footer) |
| `pub-rail -> container-edge` | `HA2` flush | `--pub-container-max-w` | Right margin rail right edge aligns flush with `.pub-main` container right edge (`+/- 1` tolerance) |
| `pub-story -> container-edge` | `HA1` / `HA5` flush | `--pub-grid-gutter` | Story title, meta, headings, body, and media blocks share one clean left edge |

---

## 5. Expressive-Mode Component Briefs (Public Pack)

1. **`.pub-frame` (Three-Region Public Shell)**
   - *Purpose:* Coordinates Time rail (left), Story (centre), and Conversation panel (right) across push (`>= 1024`) and overlay (`< 1024`) breakpoints.
   - *Why no admin primitive fits:* Admin uses a single sidebar + column; public requires simultaneous bidirectional extrusion with a Story minimum width guarantee and URL-driven state (`as_of`, `ask=1`, `timeline=1`).
   - *Accessibility:* Named landmarks (`banner`, `navigation`, `main`, `complementary` for Time rail & Conversation panel, `contentinfo`), skip link to `#main-content`, reduced-motion safe.
   - *Tokens:* `--pub-grid-gutter`, `--pub-container-max-w`, `--pub-rail-collapsed-w`, `--pub-rail-open-w`, `--pub-panel-open-w`, `--lp-motion-duration-base`.
2. **`.pub-time-rail` (Left Time Rail)**
   - *Purpose:* Site-wide temporal instrument letting visitors view Story and Ask as of any historical date, defaulting to `"Now"`.
   - *Why no admin primitive fits:* Expressive vertical strata timeline + text-equivalent list toggle + `"Return to now"` reset control.
   - *Accessibility:* Keyboard-operable strata stops, text-equivalent list view (spec §12.8), `aria-expanded` on handle, `Esc` + focus return in overlay mode.
   - *Tokens:* `--pub-rail-collapsed-w`, `--pub-rail-open-w`, `--pub-z-rail-sheet`, `--border-subtle`, `--surface`.
3. **`.pub-ask-panel` (Right Conversation Panel)**
   - *Purpose:* Persistent second-person dialogue panel scoped to either `"About this entry"` or `"About everything"`, honouring the active `as_of` date and first-person automated-answer disclosure (A-09).
   - *Why no admin primitive fits:* Expressive visitor conversation surface with scope switch, date chip, live-region answers, Book hand-off, and `sessionStorage` + URL persistence.
   - *Accessibility:* `aria-live="polite"` answer region, `Esc` + focus trap + focus return in overlay mode, highest z-index (`--pub-z-conversation`).
   - *Tokens:* `--pub-panel-open-w`, `--pub-z-conversation`, `--surface-raised`, `--border-subtle`.
4. **`.pub-nav-sheet` (Compact Destination Menu)**
   - *Purpose:* Compact-viewport destination list (`About`, `Work`, `Writing`, `Build`, `Book`, `RSS`) replacing horizontal wrapping links.
   - *Why no admin primitive fits:* Expressive public header navigation drawer paired with Brand + Menu icon + shared `ThemeToggle`.
   - *Accessibility:* `aria-expanded`, `aria-controls`, focus trap, `Esc` close, focus return to menu icon.
   - *Tokens:* `--lp-z-overlay`, `--surface-overlay`, `--lp-space-inset-section`.
5. **`.pub-owner-bar` (Authenticated Owner Strip)**
   - *Purpose:* Slim top bar shown only when an owner session is active (`Dashboard · New entry · Edit this page · Inbox N · View as visitor · Sign out`).
   - *Why no admin primitive fits:* Public-shell bridge allowing the owner to browse as a visitor and jump directly to editing the current public entry.
   - *Accessibility:* Landmark `<nav aria-label="Owner tools">`, AA contrast on neutral bar surface.
   - *Tokens:* `--surface-l2`, `--border-subtle`, `--text`, `--lp-space-proximity-3`.
6. **Shared `ThemeToggle` (Reused from Admin / `ui-core`)**
   - *Purpose:* Identical icon-only theme switcher (`sun` / `moon` Lucide icons, `aria-pressed`, `aria-label`, tooltip) shared between Admin and Public shells — zero new component required.
