# Admin Component & Variant Ledger

> Generated from `docs/design/components.json` and `docs/design/variant-ledger.json`.

<!-- VARIANT-LEDGER:START -->
## Variant Ledger (Generated from `components.json` + `variant-ledger.json`)

> Every variant must have at least 2 real production use sites or be removed. (13 variants across 26 registered components.)

### Button — text-danger (`button-text-danger`)
- **Purpose:** Signal irreversible destructive actions inline or at item/section level while preserving quiet visual weight at rest.
- **Anatomy:** `button[data-c='Button'].lp-btn.lp-btn-text.lp-btn-text-danger[data-destructive='true'][data-consequence='irreversible'] > span`
- **Tokens:** `--lp-color-role-danger-fg`, `--surface-l2`, `--lp-space-inset-item-x`, `--lp-size-control-height`, `--lp-font-weight-600`
- **Relations:** ink-edge = contentLeft +/- one-pixel tolerance via outward inline bleed; S4 above standalone section trigger
- **Do:** Use with data-consequence='irreversible' and an ADR-025 confirmation Overlay dialog.
- **Don't:** Never use for reversible actions (use Button[text] + Undo StatusLine) or as a primary fill button outside a confirm dialog.
- **Example state:** `media-unused`
- **Use sites (Rule of Two):** /admin/media (row Delete & Remove unused files) · /admin/settings/account (Revoke API token)

### Item — review | media (`item-review-media`)
- **Purpose:** Structured list rows for import triage (review: excerpt + collapsible details + actions) and uploaded assets (media: square avatar-slot thumbnail + size/date/usage meta).
- **Anatomy:** `div[data-c='Item'][data-variant='review|media'] > (.lp-item-media-row > .lp-item-thumb + .lp-item-content) + .lp-item-actions`
- **Tokens:** `--lp-size-icon-lg`, `--lp-radius-container`, `--lp-space-proximity-1`, `--lp-space-proximity-4`, `--lp-space-stack-field-to-field`
- **Relations:** title->excerpt S1 (S1); excerpt->fields/actions S3 (S3); thumb square avatar-slot radius S2 alt=''
- **Do:** Render exclusively through renderItem() or ITEM_CLIENT_SCRIPT.
- **Don't:** Never hand-assemble .lp-item-* classes in page scripts.
- **Example state:** `media-all`
- **Use sites (Rule of Two):** /admin/import (Step 3 Review items) · /admin/media (All / In use / Unused asset rows)

### Item — selected (current-item bar) (`current-item-bar`)
- **Purpose:** Indicate the currently keyboard-focused or active row in triage and navigation lists.
- **Anatomy:** `.lp-item.is-selected with ::before outward bleed surface and leading accent bar`
- **Tokens:** `--lp-space-inset-item-x`, `--lp-color-fill-accent-tint-1`, `--accent`, `--lp-radius-container`
- **Relations:** surface bleeds S2 outward while ink remains flush on contentLeft
- **Do:** Use for keyboard-navigable triage lists and active entry selection.
- **Don't:** Never shift text ink rightward when selected.
- **Example state:** `import-review`
- **Use sites (Rule of Two):** /admin/import (active triage card) · /admin/entries (active editor drawer entry)

### Choice — selected / trailing indicator (`choice-selected-indicator`)
- **Purpose:** Unified full-width radio/checkbox choice surface with label on the inner content edge and selection indicator trailing on the right.
- **Anatomy:** `label.lp-choice > input.lp-choice-input:checked + (.lp-choice-card-body | .lp-choice-btn-label) + (.lp-choice-check | .lp-choice-radio-dot)`
- **Tokens:** `--accent`, `--lp-color-fill-accent-tint-1`, `--lp-space-inset-item-y`, `--lp-space-inset-section`, `--lp-size-target-min`
- **Relations:** width = container width; label.left = choice.left + paddingLeft (0 leading slot); indicator trailing right
- **Do:** Use the same trailing-indicator layout across all single and multi-select Choices.
- **Don't:** Never reserve an empty leading icon slot before the label.
- **Example state:** `editor-media-decorative-checked`
- **Use sites (Rule of Two):** /admin/entries/:id (Decorative image & Video source Choices) · /admin/settings/visibility (Crawler policy Choices)

### Button — busy (aria-busy='true') (`button-busy`)
- **Purpose:** Communicate in-flight async work without greying out the primary action or losing contrast.
- **Anatomy:** `button[data-c='Button'][aria-busy='true'] > span.lp-btn-spinner(ring + static '...') + span(label)`
- **Tokens:** `--lp-size-icon-sm`, `--lp-border-focus`, `--lp-radius-full`, `--lp-motion-duration-slow`
- **Relations:** no disabled attribute while busy; static '...' under prefers-reduced-motion: reduce
- **Do:** Keep fields read-only and allow Cancel to abort the request while busy.
- **Don't:** Never set disabled alongside aria-busy='true' on an active upload/save button.
- **Example state:** `editor-media-uploading`
- **Use sites (Rule of Two):** /admin/entries/:id (Media dialog Uploading... button) · /admin/quick-log & /admin/settings/storage (Save buttons)

### StatusLabel — In use | Unused | High | Medium | Low | Included | Left out (`status-label-wp18`)
- **Purpose:** Convey per-row state only when siblings differ or a decision outcome changed.
- **Anatomy:** `span[data-c='StatusLabel'].lp-status-indicator > span.lp-status-dot.lp-status-dot-{tone} + span.lp-status-label`
- **Tokens:** `--lp-color-role-ok-fg`, `--lp-color-role-warn-fg`, `--text-muted`, `--lp-font-size-12`
- **Relations:** trailing right edge in Item row >= regular container breakpoint; hidden when filtered to a single status
- **Do:** Use strictly values from STATUS_VOCABULARY and hide when all siblings share the same value.
- **Don't:** Never render static 'Active' badges on every row of a static reference list.
- **Example state:** `import-review`
- **Use sites (Rule of Two):** /admin/media (In use / Unused) · /admin/import (High / Medium / Low / Included / Left out)

### Text — --lp-line-clamp-2 (`line-clamp-2`)
- **Purpose:** Bound multi-line Choice titles and import review excerpts to 2 lines with ellipsis.
- **Anatomy:** `display: -webkit-box; -webkit-line-clamp: var(--lp-line-clamp-2); -webkit-box-orient: vertical; overflow: hidden;`
- **Tokens:** `--lp-line-clamp-2`
- **Relations:** excerpt sits S1 (S1) below title and S3 (S3) above actions/fields
- **Do:** Use for secondary excerpts and choice card titles where full content is accessible on open.
- **Don't:** Never clamp primary visitor questions, answer rules, or contradiction claims.
- **Example state:** `import-review`
- **Use sites (Rule of Two):** packages/ui-admin/src/components/choice/choice.css (.lp-choice-card-title) · packages/ui-admin/src/components/item/item.css (.lp-item-body-clamp-2)

### ActionBar — page | dialog | item (`action-bar-slot`)
- **Purpose:** Standardised action container enforcing primary -> secondary -> text order and responsive full-width vs compact row rules.
- **Anatomy:** `div[data-c='ActionBar'][data-level='page|dialog|item'][data-rel='page-actions|actions'] > Button*`
- **Tokens:** `--lp-space-inline-button-button`, `--lp-space-stack-sibling-to-action-group`, `--lp-space-stack-action-bar-to-feedback`
- **Relations:** S4 (2S1) above ActionBar; S3 (S3) below ActionBar to feedback; max 2 buttons at item level
- **Do:** Use level='dialog' for sticky modal footers, level='page' for form submit bars, level='item' for row actions.
- **Don't:** Never put destructive Remove buttons below Save/Cancel in media edit dialog ActionBars.
- **Example state:** `editor-media-idle`
- **Use sites (Rule of Two):** All admin forms & dialogs · All admin item rows (/admin/media, /admin/import, /admin/audit)

### Overlay — dialog (centred) (`centered-dialog`)
- **Purpose:** Centred modal dialog with viewport-clamped height, scrollable body, and sticky footer ActionBar.
- **Anatomy:** `div[data-c='Overlay'].lp-modal-backdrop > div.lp-dialog-panel > (.lp-stack > .lp-dialog-header + .lp-dialog-body) + .lp-dialog-footer`
- **Tokens:** `--lp-size-dialog-max-w`, `--lp-space-proximity-5`, `--lp-space-inset-section`, `--lp-radius-overlay`, `--lp-elevation-e2`
- **Relations:** centred within one-pixel tolerance vertically when content fits; max-height: calc(100dvh - 2 * S4); height delta idle->error <= 1 helper line
- **Do:** Keep file/field errors inline in the field helper slot so dialog height stays stable.
- **Don't:** Never top-anchor dialogs or inject tall Notices inside the media dialog.
- **Example state:** `editor-media-edit`
- **Use sites (Rule of Two):** /admin/entries/:id (Media insert/edit dialog) · /admin/media & /admin/settings/account (Confirmation dialogs)

### Field — file (`field-file`)
- **Purpose:** Accessible native file input styled as a Secondary button trigger with inline filename/helper and inline file-validation error slot.
- **Anatomy:** `div[data-c='Field'].lp-field.lp-field-file > label.lp-field-label + .lp-field-file-row(input.lp-sr-only + label.lp-btn-secondary + span.lp-field-file-name) + p.lp-field-error[data-scenario='file-validation']`
- **Tokens:** `--lp-space-stack-label-to-control`, `--lp-color-role-danger-fg`, `--lp-font-size-13`
- **Relations:** label->control S2 (S2); error replaces helper text in place (delta <= 1 helper line)
- **Do:** Render oversize, quota, type, and per-file parse errors inline inside the file Field.
- **Don't:** Never add a drop zone inside dialogs or route file errors to a page-top Notice.
- **Example state:** `editor-media-error-oversize`
- **Use sites (Rule of Two):** /admin/entries/:id (Media dialog File field) · /admin/import (Upload files field)

### Panel — timeline | ask (`public-panel`)
- **Purpose:** Retractable public side panel (Time rail on left, Conversation panel on right) that pushes Story at desktop (both open at wide desktop, one at a time at standard desktop) and overlays with scrim, focus trap, and Esc close below desktop.
- **Anatomy:** `aside[data-c='Panel'][data-panel='timeline|ask'].pub-side-panel > .pub-side-panel-header(h2 + button.pub-icon-btn) + .pub-side-panel-body`
- **Tokens:** `--pub-size-rail-open`, `--pub-size-panel-open`, `--pub-motion-duration-panel`, `--pub-color-surface-paper`, `--pub-color-border-rule`
- **Relations:** push transition uses --pub-motion-duration-panel (zero under reduced motion); Conversation panel z-index above Time rail and Story in overlay mode
- **Do:** Progressively enhance real <a href='/timeline'> / <a href='/ask'> header triggers; keep both collapsed by default on initial load.
- **Don't:** Never shift layout on initial load or invent new Timeline/Ask features beyond the existing routes.
- **Example state:** `public-timeline-open`
- **Use sites (Rule of Two):** Public shell — index pages (/, /work, /writing, /build) · Public shell — reading & detail pages (/work/:slug, /about)

### MenuSheet — default (`public-menu-sheet`)
- **Purpose:** Compact public destination sheet listing About, Work, Writing, Build, Book, and RSS with focus trap, Esc dismissal, and focus return.
- **Anatomy:** `div[data-c='MenuSheet'].pub-menu-sheet > .pub-menu-sheet-scrim + nav.pub-menu-sheet-panel`
- **Tokens:** `--pub-color-surface-canvas`, `--pub-color-border-rule`, `--pub-space-page-margin-compact`, `--pub-size-icon-btn`
- **Relations:** opens from compact header menu icon button; returns focus to menu trigger on Esc or backdrop close
- **Do:** Use standard destination links (never tabs) inside the sheet.
- **Don't:** Never include Timeline or Ask inside the compact menu sheet (they have dedicated leading/trailing icon triggers).
- **Example state:** `public-menu-open`
- **Use sites (Rule of Two):** Public shell compact index pages · Public shell compact entry detail pages

### toast — neutral | success | danger (`toast-feedback`)
- **Purpose:** Transient action feedback (Inserted, No changes to save, Undo, Draft restored, and async action failures) in a stacked, de-duplicated viewport region without shifting page layout (V65, V88).
- **Anatomy:** `div.lp-toast-region > div[data-c='toast'][data-tone='neutral|success|danger'][role='status|alert'].lp-toast > .lp-toast-message + .lp-toast-actions(Button[text]?, close)`
- **Tokens:** `--lp-z-toast`, `--lp-size-toast-max-w`, `--lp-space-proximity-4`, `--lp-space-proximity-3`, `--lp-motion-duration-base`, `--lp-motion-duration-fast`
- **Relations:** region offset S4; width min(--lp-size-toast-max-w, 100vw - 2*S3); bottom-right at desktop breakpoint, top-centre below; max 3 stacked, de-duplicated, 6s auto-dismiss paused on hover/focus (danger persistent)
- **Do:** Route button-initiated confirmations, undoable removals, draft-restored notices, and async failures through showToast() / renderToast().
- **Don't:** Never inject raw HTML into #ref-status-line or route field validation errors to a Toast.
- **Example state:** `toast-stack`
- **Use sites (Rule of Two):** /admin/entries/:id (No changes to save, Entry unlisted Undo, Image removed Undo, Media Inserted, Draft restored Discard) · /admin/settings/* & /admin/media (Async action failures)

<!-- VARIANT-LEDGER:END -->
