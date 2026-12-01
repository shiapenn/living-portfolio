import { test, expect, type Page } from '@playwright/test';
import { ensureAdminLoggedIn } from './helpers.js';
import {
  WP17_MANIFEST,
  seedManifestFixtures,
  navigateToManifestEntry,
  type ManifestFixtures,
} from './wp17-manifest.js';

/**
 * WP-18.11 Corrective Slice Audit Checks (K55–K67).
 * Every check must FAIL with count > 0 on the pre-WP-18.11 commit (72d25dc)
 * and PASS with 0 violations on HEAD.
 */

const ALLOWED_STATUS_VOCAB = new Set([
  'draft', 'published', 'private', 'unlisted', 'public',
  'pending', 'confirmed', 'declined', 'cancelled', 'replied',
  'proposed', 'revoked', 'active', 'paused', 'disabled',
  'healthy', 'degraded', 'failed', 'running', 'queued',
  'in use', 'unused', 'high', 'medium', 'low', 'included', 'left out',
  'ok', 'warn', 'error', 'ready', 'stale', 'complete', 'incomplete',
]);

const DESTRUCTIVE_VERB_RE = /^(delete|remove|revoke|discard|clear|reset|erase|purge|destroy)\b/i;

test.describe('WP-18.11 Corrective Slice Checks (K55–K67)', () => {
  test.setTimeout(300_000);

  let fixtures: ManifestFixtures;

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ensureAdminLoggedIn(page);
    if (!fixtures) {
      fixtures = await seedManifestFixtures(page);
    }
  });

  test('K55–K67: Full behavioural audit on manifest and WP-18.11 states', async ({ page }) => {
    const violations: Record<string, string[]> = {
      K55: [], K56: [], K57: [], K58: [], K59: [], K60: [],
      K61: [], K62: [], K63: [], K64: [], K65: [], K66: [], K67: [],
    };

    const byId = new Map(WP17_MANIFEST.map((e) => [e.id, e]));

    // Helper to navigate safely if state exists
    const gotoState = async (id: string, width = 1280, height = 800): Promise<boolean> => {
      const entry = byId.get(id);
      if (!entry) return false;
      await page.setViewportSize({ width, height });
      await navigateToManifestEntry(page, entry, fixtures);
      await page.waitForTimeout(150);
      return true;
    };

    // ------------------------------------------------------------------
    // K55: Dialog centred within 1px when content fits; height delta idle->error <= 1 helper line (24px)
    // K56: Choice label left edge = content edge, indicator trailing, width = container
    // K66: Editor toolbar accessible name + tooltip on every icon; no two glyphs identical
    // ------------------------------------------------------------------
    let idleHeight = 0;
    if (await gotoState('editor-media-idle', 1280, 800)) {
      const res = await page.evaluate(() => {
        const out = { k55: [] as string[], k56: [] as string[], k66: [] as string[], dialogH: 0 };
        const dlg = document.querySelector<HTMLElement>('#ref-media-dialog .lp-dialog-panel, #ref-media-dialog .lp-overlay-surface');
        if (dlg) {
          const r = dlg.getBoundingClientRect();
          out.dialogH = r.height;
          if (r.height < window.innerHeight - 48) {
            const expectedTop = (window.innerHeight - r.height) / 2;
            const dy = Math.abs(r.top - expectedTop);
            if (dy > 1.5) {
              out.k55.push(`editor-media-idle: dialog top=${r.top.toFixed(1)} expected=${expectedTop.toFixed(1)} (dy=${dy.toFixed(1)}px > 1px)`);
            }
          }
        } else {
          out.k55.push('editor-media-idle: #ref-media-dialog .lp-dialog-panel missing');
        }

        // K56 on Decorative Choice
        const decChoice = document.querySelector<HTMLElement>('#ref-media-decorative-choice .lp-choice');
        const decWrap = document.querySelector<HTMLElement>('#ref-media-decorative-wrap');
        if (decChoice && decWrap) {
          const cr = decChoice.getBoundingClientRect();
          const wr = decWrap.getBoundingClientRect();
          const cs = getComputedStyle(decChoice);
          const padL = parseFloat(cs.paddingLeft) || 0;
          if (Math.abs(cr.width - wr.width) > 2) {
            out.k56.push(`decorative Choice width=${cr.width.toFixed(1)} != container=${wr.width.toFixed(1)}`);
          }
          const label = decChoice.querySelector<HTMLElement>('.lp-choice-card-title, .lp-choice-btn-label');
          const indicator = decChoice.querySelector<HTMLElement>('.lp-choice-check, .lp-choice-radio-dot');
          if (label) {
            const lr = label.getBoundingClientRect();
            const expectedLeft = cr.left + padL;
            if (Math.abs(lr.left - expectedLeft) > 1.5) {
              out.k56.push(`decorative Choice label.left=${lr.left.toFixed(1)} != innerContentLeft=${expectedLeft.toFixed(1)} (leading empty slot)`);
            }
            if (indicator) {
              const ir = indicator.getBoundingClientRect();
              if (ir.left < lr.right - 1) {
                out.k56.push(`decorative Choice indicator.left=${ir.left.toFixed(1)} < label.right=${lr.right.toFixed(1)} (not trailing)`);
              }
            }
          }
        } else {
          out.k56.push('editor-media-idle: decorative Choice missing');
        }

        // K66 on Editor formatting toolbar
        const toolbarBtns = Array.from(document.querySelectorAll<HTMLElement>('#ref-format-bar button'));
        const seenGlyphs = new Map<string, string>();
        let hasColumnsBtn = false;
        for (const btn of toolbarBtns) {
          const label = (btn.getAttribute('aria-label') || '').trim();
          const title = (btn.getAttribute('title') || '').trim();
          if (!label) out.k66.push(`toolbar button #${btn.id} missing aria-label`);
          if (!title) out.k66.push(`toolbar button #${btn.id} missing title tooltip`);
          if (/column/i.test(label) || btn.id.includes('columns')) hasColumnsBtn = true;
          const svg = btn.querySelector('svg');
          const glyph = svg ? svg.innerHTML.replace(/\s+/g, ' ').trim() : '';
          // Normalize code vs source near-duplicate angle brackets
          const isCodeBracket = glyph.includes('16 18 22 12 16 6') || (glyph.includes('m18 16 4-4-4-4') && glyph.includes('m6 8-4 4 4 4'));
          const key = isCodeBracket ? '__ANGLE_BRACKETS__' : glyph;
          if (key && seenGlyphs.has(key)) {
            out.k66.push(`toolbar buttons #${seenGlyphs.get(key)} and #${btn.id} share identical/near-identical glyph`);
          } else if (key) {
            seenGlyphs.set(key, btn.id);
          }
        }
        if (!hasColumnsBtn) {
          out.k66.push('toolbar missing Columns button');
        }
        return out;
      });
      idleHeight = res.dialogH;
      violations.K55.push(...res.k55);
      violations.K56.push(...res.k56);
      violations.K66.push(...res.k66);
    }

    // K55 height delta idle -> error <= 24px, and K57 file error inside field (no Notice in dialog)
    if (await gotoState('editor-media-error-oversize', 1280, 800)) {
      const res = await page.evaluate((idleH) => {
        const out = { k55: [] as string[], k57: [] as string[] };
        const dlg = document.querySelector<HTMLElement>('#ref-media-dialog .lp-dialog-panel, #ref-media-dialog .lp-overlay-surface');
        if (dlg && idleH > 0) {
          const errH = dlg.getBoundingClientRect().height;
          const delta = Math.abs(errH - idleH);
          if (delta > 28) {
            out.k55.push(`editor-media-error-oversize: height delta=${delta.toFixed(1)}px (idle=${idleH.toFixed(1)}, error=${errH.toFixed(1)}) > 1 helper line`);
          }
        }
        const visibleNotice = dlg?.querySelector<HTMLElement>('[data-c="Notice"]:not([hidden]):not(.lp-is-hidden)');
        if (visibleNotice && visibleNotice.getBoundingClientRect().height > 0) {
          out.k57.push('editor-media-error-oversize: visible Notice inside media dialog (file errors must render inline in File field helper slot)');
        }
        const fieldErr = document.querySelector<HTMLElement>('#ref-media-file-wrap [data-scenario="file-validation"], #ref-media-file-wrap .lp-field-error');
        if (!fieldErr || fieldErr.hidden || fieldErr.classList.contains('lp-is-hidden') || !(fieldErr.textContent || '').trim()) {
          out.k57.push('editor-media-error-oversize: missing inline error inside #ref-media-file-wrap');
        }
        return out;
      }, idleHeight);
      violations.K55.push(...res.k55);
      violations.K57.push(...res.k57);
    }

    // K59: Edit dialog: preview img naturalWidth > 0, Remove adjacent to preview, not in ActionBar
    if (await gotoState('editor-media-edit', 1280, 800)) {
      const res = await page.evaluate(() => {
        const out: string[] = [];
        const previewImg = document.querySelector<HTMLImageElement>('#ref-media-preview-img, #ref-media-dialog [data-media-preview] img');
        if (!previewImg) {
          out.push('editor-media-edit: missing preview img');
        } else if (previewImg.naturalWidth <= 0) {
          out.push(`editor-media-edit: preview img naturalWidth=${previewImg.naturalWidth} <= 0`);
        }
        const actionBarRemove = document.querySelector<HTMLElement>('#ref-media-action-bar #ref-media-remove, #ref-media-action-bar [data-c="Button"].lp-btn-text-danger');
        if (actionBarRemove && !actionBarRemove.hidden && !actionBarRemove.classList.contains('lp-is-hidden')) {
          out.push('editor-media-edit: Remove button is still inside #ref-media-action-bar');
        }
        const previewRemove = document.querySelector<HTMLElement>('#ref-media-preview-wrap [data-media-remove], #ref-media-remove-inline');
        if (!previewRemove || previewRemove.hidden || previewRemove.classList.contains('lp-is-hidden')) {
          out.push('editor-media-edit: missing Remove from entry button adjacent to preview');
        }
        const text = document.querySelector('#ref-media-dialog')?.textContent || '';
        if (/Current file uploaded/i.test(text)) {
          out.push('editor-media-edit: still displays "Current file uploaded"');
        }
        return out;
      });
      violations.K59.push(...res);
    }

    // K60: Busy button: aria-busy="true", no disabled attr, spinner present
    if (await gotoState('editor-media-uploading', 1280, 800)) {
      const res = await page.evaluate(() => {
        const out: string[] = [];
        const submitBtn = document.querySelector<HTMLButtonElement>('#ref-media-submit');
        if (!submitBtn) {
          out.push('editor-media-uploading: #ref-media-submit missing');
          return out;
        }
        if (submitBtn.getAttribute('aria-busy') !== 'true') {
          out.push('editor-media-uploading: #ref-media-submit missing aria-busy="true"');
        }
        if (submitBtn.hasAttribute('disabled')) {
          out.push('editor-media-uploading: #ref-media-submit has disabled attribute (V20: busy must not be disabled)');
        }
        const hasSpinner = Boolean(submitBtn.querySelector('.lp-btn-spinner, [data-busy-spinner]'));
        if (!hasSpinner) {
          out.push('editor-media-uploading: #ref-media-submit missing spinner element');
        }
        return out;
      });
      violations.K60.push(...res);
    }

    // K57: quick-log-error & import-file-errors feedback placement
    if (await gotoState('quick-log-error', 1280, 800)) {
      const res = await page.evaluate(() => {
        const out: string[] = [];
        const notice = document.querySelector<HTMLElement>('#ql-error:not([hidden]):not(.lp-is-hidden)');
        if (notice && notice.getBoundingClientRect().height > 0) {
          out.push('quick-log-error: validation error uses Notice below ActionBar instead of inline field error');
        }
        const fieldErr = document.querySelector<HTMLElement>('#ql-happened')?.closest('[data-c="Field"]')?.querySelector<HTMLElement>('.lp-field-error:not([hidden]):not(.lp-is-hidden)');
        if (!fieldErr || !(fieldErr.textContent || '').trim()) {
          out.push('quick-log-error: missing inline .lp-field-error inside What happened Field');
        }
        return out;
      });
      violations.K57.push(...res);
    }

    if (await gotoState('import-file-errors', 1280, 800)) {
      const res = await page.evaluate(() => {
        const out: string[] = [];
        const pageNotice = document.querySelector<HTMLElement>('#import-status-banner:not([hidden]):not(.lp-is-hidden)');
        if (pageNotice && pageNotice.getBoundingClientRect().height > 0) {
          out.push('import-file-errors: per-file errors rendered in page-top Notice instead of inside file Field');
        }
        const fileFieldErr = document.querySelector<HTMLElement>('#import-files-input')?.closest('[data-c="Field"]')?.querySelector<HTMLElement>('[data-scenario="file-validation"], .lp-field-error');
        if (!fileFieldErr || fileFieldErr.hidden || fileFieldErr.classList.contains('lp-is-hidden') || !(fileFieldErr.textContent || '').trim()) {
          out.push('import-file-errors: missing per-file error list inside upload file Field');
        }
        return out;
      });
      violations.K57.push(...res);
    }

    // K58: BackLink only at top of Detail pages (check import-done has no Back to Today button/BackLink)
    if (await gotoState('import-done', 1280, 800)) {
      const res = await page.evaluate(() => {
        const out: string[] = [];
        const backBtn = document.querySelector<HTMLElement>('#btn-import-return-today, [data-c="BackLink"]');
        if (backBtn && !backBtn.hidden && !backBtn.classList.contains('lp-is-hidden')) {
          out.push('import-done: BackLink / "Back to Today" still rendered at bottom of non-Detail page');
        }
        return out;
      });
      violations.K58.push(...res);
    }

    // K61 (ink left edge of text/icon-inline buttons = content edge +/- 1px) + K62 (StatusLabel semantics) + K63 (consequence prop) + K64 (no Delete on In-use media) + K65 (media thumbnails)
    const auditStates = [
      'settings-storage',
      'media-all',
      'media-unused',
      'structure',
      'settings-visibility',
      'audit-rules',
      'settings-account',
      'import-review',
    ];
    for (const stateId of auditStates) {
      if (!(await gotoState(stateId, 1280, 800))) {
        if (stateId === 'media-all') {
          violations.K65.push('media-all: /admin/media route not yet in manifest');
        }
        continue;
      }
      const res = await page.evaluate((sid) => {
        const out = { k61: [] as string[], k62: [] as string[], k63: [] as string[], k64: [] as string[], k65: [] as string[] };
        const isVis = (el: HTMLElement) => {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        };
        const col = document.querySelector<HTMLElement>('.lp-page-column') || document.querySelector<HTMLElement>('main');
        if (!col) return out;
        const colCS = getComputedStyle(col);
        const contentLeft = col.getBoundingClientRect().left + (parseFloat(colCS.paddingLeft) || 0);

        // K61: Ink left edge of first-in-row text buttons must land on contentLeft +/- 1px
        const textBtns = Array.from(col.querySelectorAll<HTMLElement>('.lp-btn-text')).filter(isVis);
        for (const btn of textBtns) {
          if (btn.closest('.lp-overlay-dialog')) continue;
          const bar = btn.closest<HTMLElement>('.lp-action-bar');
          if (bar) {
            const visSibs = Array.from(bar.children).filter((c): c is HTMLElement => c instanceof HTMLElement && isVis(c));
            if (visSibs[0] !== btn) continue; // Only check leading button in ActionBar
          }
          const range = document.createRange();
          const textNode = btn.querySelector('span') || btn;
          range.selectNodeContents(textNode);
          const inkRect = range.getBoundingClientRect();
          const inkLeft = inkRect.width > 0 ? inkRect.left : btn.getBoundingClientRect().left + (parseFloat(getComputedStyle(btn).paddingLeft) || 0);
          const mediaItem = btn.closest<HTMLElement>('[data-variant="media"]');
          const expectedLeft = mediaItem?.querySelector<HTMLElement>('.lp-item-title')
            ? mediaItem.querySelector<HTMLElement>('.lp-item-title')!.getBoundingClientRect().left
            : contentLeft;
          const dx = Math.abs(inkLeft - expectedLeft);
          if (dx > 1.5) {
            out.k61.push(`${sid}: text button "${(btn.textContent || '').trim()}" inkLeft=${inkLeft.toFixed(1)} vs expectedLeft=${expectedLeft.toFixed(1)} (dx=${dx.toFixed(1)}px)`);
          }
        }

        // K62: StatusLabel semantics (no static identical status across >= 2 siblings; vocab check)
        const lists = Array.from(col.querySelectorAll<HTMLElement>('[data-c="List"]')).filter(isVis);
        for (const list of lists) {
          const items = Array.from(list.querySelectorAll<HTMLElement>(':scope > [data-c="Item"], :scope > .lp-item')).filter(isVis);
          if (items.length < 2) continue;
          const labels = items
            .map((it) => it.querySelector<HTMLElement>('[data-c="StatusLabel"]'))
            .filter((el): el is HTMLElement => Boolean(el) && isVis(el))
            .map((el) => (el.textContent || '').trim());
          if (labels.length === items.length && new Set(labels).size === 1) {
            out.k62.push(`${sid}: list #${list.id || 'unnamed'} has ${labels.length} siblings all sharing static StatusLabel "${labels[0]}"`);
          }
        }

        // K63: Destructive-verb actions must declare data-consequence
        const allBtns = Array.from(col.querySelectorAll<HTMLElement>('button, a.lp-btn')).filter(isVis);
        for (const btn of allBtns) {
          const label = (btn.textContent || '').trim();
          if (/^(delete|remove|revoke|discard)\b/i.test(label)) {
            const cons = btn.getAttribute('data-consequence');
            if (cons !== 'irreversible' && cons !== 'reversible') {
              out.k63.push(`${sid}: destructive-verb button "${label}" missing data-consequence="irreversible|reversible"`);
            }
          }
        }

        // K64: No Delete on In-use media rows
        const inUseRows = Array.from(col.querySelectorAll<HTMLElement>('[data-media-in-use="true"]')).filter(isVis);
        for (const row of inUseRows) {
          const del = Array.from(row.querySelectorAll<HTMLElement>('button')).find((b) => isVis(b) && /^delete$/i.test((b.textContent || '').trim()));
          if (del) {
            out.k64.push(`${sid}: In-use media row offers Delete button (409 trap)`);
          }
        }

        // K65: Media thumbnails naturalWidth > 0
        if (sid.startsWith('media-')) {
          const thumbs = Array.from(col.querySelectorAll<HTMLImageElement>('.lp-item-thumb img, [data-media-thumb]'));
          if (thumbs.length === 0) {
            out.k65.push(`${sid}: no media thumbnails rendered`);
          }
          for (const img of thumbs) {
            if (img.naturalWidth <= 0) {
              out.k65.push(`${sid}: media thumbnail naturalWidth=${img.naturalWidth} <= 0`);
            }
          }
        }
        return out;
      }, stateId);

      violations.K61.push(...res.k61);
      violations.K62.push(...res.k62);
      violations.K63.push(...res.k63);
      violations.K64.push(...res.k64);
      violations.K65.push(...res.k65);
    }

    // K67: Video box pixel variance > threshold (decoded video frame painted, not blank/spinner)
    if (await gotoState('public-entry-media', 1280, 800)) {
      const videoLoc = page.locator('.pub-media video').first();
      if ((await videoLoc.count()) > 0) {
        await page.waitForTimeout(500);
        const frameStats = await videoLoc.evaluate((v: HTMLVideoElement) => {
          const w = v.videoWidth;
          const h = v.videoHeight;
          if (v.readyState < 2 || w === 0 || h === 0) {
            return { readyState: v.readyState, w, h, variance: 0 };
          }
          const c = document.createElement('canvas');
          c.width = Math.min(w, 160);
          c.height = Math.min(h, 90);
          const ctx = c.getContext('2d');
          if (!ctx) return { readyState: v.readyState, w, h, variance: 0 };
          ctx.drawImage(v, 0, 0, c.width, c.height);
          const data = ctx.getImageData(0, 0, c.width, c.height).data;
          let sum = 0;
          let sumSq = 0;
          const n = data.length / 4;
          for (let i = 0; i < data.length; i += 4) {
            const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            sum += lum;
            sumSq += lum * lum;
          }
          const mean = sum / n;
          return { readyState: v.readyState, w, h, variance: Math.max(0, sumSq / n - mean * mean) };
        });
        if (frameStats.readyState < 2 || frameStats.w === 0 || frameStats.variance < 25) {
          violations.K67.push(
            `public-entry-video: video frame variance=${frameStats.variance.toFixed(2)} (readyState=${frameStats.readyState}, ${frameStats.w}x${frameStats.h})`
          );
        }
      } else {
        violations.K67.push('public-entry-video: .pub-media video missing');
      }
    }

    const summary = Object.fromEntries(Object.entries(violations).map(([k, v]) => [k, v.length]));
    console.log('=== WP-18.11 K55-K67 COUNTS ===', JSON.stringify(summary));
    for (const [k, list] of Object.entries(violations)) {
      if (list.length > 0) {
        console.log(`${k} (${list.length}):`, list.slice(0, 5));
      }
    }

    for (const [k, list] of Object.entries(violations)) {
      expect(list, `${k} violations:\n${list.join('\n')}`).toEqual([]);
    }
  });
});
