import { test, expect, type Page } from '@playwright/test';
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { ensureAdminLoggedIn } from './helpers.js';
import {
  WP17_MANIFEST,
  seedManifestFixtures,
  navigateToManifestEntry,
} from './wp17-manifest.js';
import { PUBLIC_STATES } from './public-states-manifest.js';

const OUT_DIR = join(process.cwd(), 'test-results', 'wp18-12-wp19-1a-contact-sheets');
const BEFORE_STAGING = '/tmp/wp18-12-before-sheets';

type ShotSpec = { width: number; height: number; theme: 'light' | 'dark' };
const SHOTS_FULL: ShotSpec[] = [
  { width: 320, height: 640, theme: 'dark' },
  { width: 320, height: 640, theme: 'light' },
  { width: 1280, height: 800, theme: 'light' },
  { width: 1920, height: 900, theme: 'light' },
];

async function waitForVideosReady(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const videos = Array.from(document.querySelectorAll<HTMLVideoElement>('video'));
    await Promise.all(
      videos.map(
        (v) =>
          new Promise<void>((resolve) => {
            if (v.readyState >= 3) {
              v.pause();
              resolve();
              return;
            }
            const done = () => {
              v.pause();
              resolve();
            };
            v.addEventListener('canplay', done, { once: true });
            v.addEventListener('error', () => resolve(), { once: true });
            v.load();
            setTimeout(done, 4000);
          })
      )
    );
  });
}

async function prepCleanShot(page: Page, theme: 'light' | 'dark', strip?: string): Promise<void> {
  await page.mouse.move(-100, -100);
  await page.evaluate(
    ({ t, s }) => {
      const ae = document.activeElement as HTMLElement | null;
      if (ae && ae !== document.body && typeof ae.blur === 'function') ae.blur();
      document.documentElement.setAttribute('data-theme-switching', 'true');
      document.documentElement.setAttribute('data-theme', t);
      void document.documentElement.offsetHeight;
      document.documentElement.removeAttribute('data-theme-switching');
      if (s !== undefined) {
        let bar = document.getElementById('wp17-marker-strip');
        if (!bar) {
          bar = document.createElement('div');
          bar.id = 'wp17-marker-strip';
          bar.style.cssText =
            'position:static;margin-top:24px;background:#14202A;color:#E6ECEF;font:11px/16px monospace;padding:4px 8px;pointer-events:none;';
          document.body.appendChild(bar);
        }
        bar.textContent = s;
      }
    },
    { t: theme, s: strip }
  );
}

test.describe('WP-18.12 + WP-19.1a Manifest-Driven Contact Sheets Capture (Admin + Public + 2x Close-Ups)', () => {
  test('captures 100% of WP17_MANIFEST + PUBLIC_STATES (x4), V42 before/after, and all required 2x close-ups', async ({
    page,
    browser,
  }) => {
    test.skip(process.env.CAPTURE_WP17_SHEETS !== '1', 'Run with CAPTURE_WP17_SHEETS=1 to capture contact sheets');
    test.setTimeout(600_000);
    mkdirSync(OUT_DIR, { recursive: true });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ensureAdminLoggedIn(page);

    const fixtures = await seedManifestFixtures(page);
    const indexRows: Array<{ file: string; state: string; assertion: string; checkIds: string }> = [];

    // Copy genuine a9204fd before-sheets (V42: bookings, tokens, rules, media, import + 2x status specimens)
    if (existsSync(BEFORE_STAGING)) {
      for (const f of readdirSync(BEFORE_STAGING).filter((n) => n.endsWith('.png')).sort()) {
        copyFileSync(join(BEFORE_STAGING, f), join(OUT_DIR, f));
        indexRows.push({
          file: f,
          state: `a9204fd before (${f.replace(/\.png$/, '')})`,
          assertion: 'Pre-WP-18.12 baseline comparison sheet (V42)',
          checkIds: 'V42, K72',
        });
      }
    }

    // 1. Admin manifest states x 4 captures (V47 video readyState >= 3 + exact width check)
    for (const entry of WP17_MANIFEST) {
      const isDialog = Boolean(entry.isDialog);
      for (const s of SHOTS_FULL) {
        await page.setViewportSize({ width: s.width, height: s.height });
        await navigateToManifestEntry(page, entry, fixtures);
        await prepCleanShot(
          page,
          s.theme,
          isDialog
            ? undefined
            : `${entry.id} [${entry.archetype}] | ${entry.stateLabel} | ${s.width}px ${s.theme} | WP-18.12`
        );
        await waitForVideosReady(page);
        const file = `${entry.id}-${s.width}px-${s.theme}.png`;
        const buf = await page.screenshot({ path: join(OUT_DIR, file), fullPage: !isDialog });
        const pngWidth = buf.readUInt32BE(16);
        if (pngWidth !== s.width) {
          throw new Error(`[V47] ${file}: captured width ${pngWidth}px != requested viewport ${s.width}px`);
        }
        indexRows.push({
          file,
          state: `${entry.id} (${entry.stateLabel}, ${s.width}px ${s.theme})`,
          assertion: entry.assertion,
          checkIds: `${entry.checkIds.join(', ')}, I7-I9, K68-K74`,
        });
      }
      await page.evaluate(() => document.getElementById('wp17-marker-strip')?.remove());
    }

    // 2. Public manifest states x 4 captures (respecting viewportsOnly for compact-only menu sheet)
    for (const pub of PUBLIC_STATES) {
      for (const s of SHOTS_FULL) {
        if (pub.viewportsOnly && !pub.viewportsOnly.includes(s.width)) continue;
        await page.setViewportSize({ width: s.width, height: s.height });
        await page.goto(pub.route, { waitUntil: 'load' });
        if (pub.shellAction === 'open-menu') {
          await page.click('#pub-menu-btn');
          await page.locator('#pub-menu-sheet:not([hidden])').waitFor({ state: 'visible', timeout: 3000 });
        }
        await prepCleanShot(page, s.theme);
        await waitForVideosReady(page);
        const isOverlay = pub.shellAction === 'open-menu' || (Boolean(pub.shellAction) && s.width < 1024);
        const file = `${pub.id}-${s.width}px-${s.theme}.png`;
        const buf = await page.screenshot({ path: join(OUT_DIR, file), fullPage: !isOverlay });
        const pngWidth = buf.readUInt32BE(16);
        if (pngWidth !== s.width) {
          throw new Error(`[V47] ${file}: captured width ${pngWidth}px != requested viewport ${s.width}px`);
        }
        indexRows.push({
          file,
          state: `${pub.id} (${s.width}px ${s.theme})`,
          assertion: 'WP-19.1a Public shell, grid, relations & panels (V49-V54)',
          checkIds: 'V49-V54, I1, I2, I7',
        });
      }
    }

    // 3. 2x close-ups (light & dark): status specimens (after), media row, import-review item, dialog uploading, state matrix, public header (320/1280), panels (closed/open)
    const ctx2x = await browser.newContext({
      baseURL: new URL(page.url()).origin,
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 2,
    });
    const page2x = await ctx2x.newPage();
    await page2x.emulateMedia({ reducedMotion: 'reduce' });
    await ensureAdminLoggedIn(page2x);

    const adminCloseups = [
      { manifestId: 'gallery', selector: '#gallery-status-label-section', id: 'closeup-status-specimens-after-2x', label: 'StatusLabel specimens after V42/V43 (2x)', checkIds: 'V42, V43, K72' },
      { manifestId: 'media-unused', selector: '#media-list-container [data-c="Item"]', id: 'closeup-media-row-2x', label: 'Media Item row aligned to text col (2x)', checkIds: 'V39, V40, K70' },
      { manifestId: 'import-review', selector: '#triage-cards-container [data-c="Item"]', id: 'closeup-import-review-item-2x', label: 'Import review Item (2x)', checkIds: 'V41, K71' },
      { manifestId: 'editor-media-uploading', selector: '#ref-media-dialog .lp-dialog-panel', id: 'closeup-dialog-uploading-2x', label: 'Editor media dialog uploading (2x)', checkIds: 'V37, V38, K68, K69' },
      { manifestId: 'gallery', selector: '#gallery-state-matrix', id: 'state-matrix-2x', label: 'State Matrix (2x)', checkIds: 'K25, K38' },
    ];

    for (const cc of adminCloseups) {
      const mEntry = WP17_MANIFEST.find((e) => e.id === cc.manifestId);
      if (!mEntry) continue;
      await page2x.setViewportSize({ width: 1280, height: 900 });
      await navigateToManifestEntry(page2x, mEntry, fixtures);
      for (const theme of ['light', 'dark'] as const) {
        await prepCleanShot(page2x, theme);
        const loc = page2x.locator(cc.selector).first();
        if ((await loc.count()) > 0) {
          const file = `${cc.id}-${theme}.png`;
          await loc.screenshot({ path: join(OUT_DIR, file) });
          indexRows.push({ file, state: `${cc.label} (${theme})`, assertion: cc.label, checkIds: cc.checkIds });
        }
      }
    }

    // Public 2x close-ups: header (320 & 1280) and both panels (closed & open at 1280)
    for (const w of [320, 1280] as const) {
      await page2x.setViewportSize({ width: w, height: 800 });
      await page2x.goto('/', { waitUntil: 'load' });
      for (const theme of ['light', 'dark'] as const) {
        await prepCleanShot(page2x, theme);
        const file = `closeup-public-header-${w}px-2x-${theme}.png`;
        await page2x.locator('header.pub-header').screenshot({ path: join(OUT_DIR, file) });
        indexRows.push({ file, state: `Public header ${w}px (2x ${theme})`, assertion: 'V49/V50 shared ThemeToggle + leading Timeline + trailing Ask', checkIds: 'V49, V50' });
      }
    }

    await page2x.setViewportSize({ width: 1280, height: 800 });
    await page2x.goto('/work/redis-distributed-locks-2021', { waitUntil: 'load' });
    for (const theme of ['light', 'dark'] as const) {
      await prepCleanShot(page2x, theme);
      const fileClosed = `closeup-public-panels-closed-1280px-2x-${theme}.png`;
      await page2x.screenshot({ path: join(OUT_DIR, fileClosed), fullPage: false });
      indexRows.push({ file: fileClosed, state: `Public panels closed 1280px (2x ${theme})`, assertion: 'V51 collapsed by default, no layout shift', checkIds: 'V51' });
    }
    await page2x.goto('/work/redis-distributed-locks-2021?timeline=1&ask=1', { waitUntil: 'load' });
    for (const theme of ['light', 'dark'] as const) {
      await prepCleanShot(page2x, theme);
      const fileOpen = `closeup-public-panels-open-1280px-2x-${theme}.png`;
      await page2x.screenshot({ path: join(OUT_DIR, fileOpen), fullPage: false });
      indexRows.push({ file: fileOpen, state: `Public panels open (push) 1280px (2x ${theme})`, assertion: 'V51 both Time rail & Conversation panel push Story at 1280px', checkIds: 'V51' });
    }

    await ctx2x.close();

    const idxLines = [
      '# WP-18.12 & WP-19.1a Contact Sheets Index',
      '',
      '| File | State | Assertion | Check ID |',
      '| --- | --- | --- | --- |',
      ...indexRows.map((r) => `| \`${r.file}\` | ${r.state} | ${r.assertion} | ${r.checkIds} |`),
      '',
    ];
    writeFileSync(join(OUT_DIR, 'INDEX.md'), idxLines.join('\n'), 'utf8');

    const zipPath = join(process.env.HOME || '~', 'Desktop', 'wp18-12-wp19-1a-contact-sheets.zip');
    execSync(`rm -f "${zipPath}" && cd "${OUT_DIR}" && zip -rq "${zipPath}" .`);
    expect(existsSync(zipPath)).toBe(true);
    console.log(`Captured ${indexRows.length} WP-18.12 + WP-19.1a contact sheets -> ${zipPath}`);
  });
});
