import { test, expect } from '@playwright/test';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ensureAdminLoggedIn } from './helpers.js';
import { WP17_MANIFEST, seedManifestFixtures, navigateToManifestEntry } from './wp17-manifest.js';

const BASELINE_ROOT = join(process.cwd(), 'tests', 'e2e', 'baselines');
const DARWIN_DIR = join(BASELINE_ROOT, 'darwin');
const PLATFORM_DIR = join(BASELINE_ROOT, process.platform);
const MAX_TOTAL_BYTES = 4 * 1024 * 1024; // V35: <= 4 MiB total
const SHOTS = [
  { width: 320, height: 640 },
  { width: 1280, height: 800 },
] as const;

test.describe('WP-19.0 Pixel Baselines (V35, 320 light + 1280 light, <= 4 MiB)', () => {
  test('committed baseline store covers 100% of manifest (320 + 1280 light) and stays <= 4 MiB', () => {
    expect(existsSync(DARWIN_DIR)).toBe(true);
    const files = readdirSync(DARWIN_DIR).filter((f) => f.endsWith('.png')).sort();
    const expectedFiles = WP17_MANIFEST.flatMap((e) =>
      SHOTS.map((s) => `${e.id}-${s.width}px-light.png`)
    ).sort();

    expect(files).toEqual(expectedFiles);

    let totalBytes = 0;
    const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const f of files) {
      const full = join(DARWIN_DIR, f);
      totalBytes += statSync(full).size;
      const head = readFileSync(full).subarray(0, 8);
      expect(head.equals(PNG_MAGIC)).toBe(true);
    }
    expect(totalBytes).toBeLessThanOrEqual(MAX_TOTAL_BYTES);
    console.log(
      `[V35 Baselines] ${files.length} PNGs verified, total ${(totalBytes / (1024 * 1024)).toFixed(2)} MiB (limit 4.00 MiB).`
    );
  });

  test('pixel comparison against committed baselines passes with maxDiffPixelRatio <= 0.001 (0 visual diff vs WP-18.11)', async ({
    page,
  }, testInfo) => {
    test.setTimeout(300_000);
    const hasPlatformBaselines = existsSync(PLATFORM_DIR);
    if (!hasPlatformBaselines && process.env.STRICT_PIXEL_BASELINES !== '1') {
      test.skip(
        true,
        `Platform "${process.platform}" baselines not yet generated (darwin baselines verified for integrity).`
      );
      return;
    }

    // Configure snapshot path template to read directly from tests/e2e/baselines/<platform>/
    testInfo.snapshotSuffix = '';
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ensureAdminLoggedIn(page);
    const fixtures = await seedManifestFixtures(page);

    let compared = 0;
    const diffs: string[] = [];
    const maskLocators = [
      page.locator('.lp-icon-spin'),
      page.locator('.lp-btn-spinner'),
      page.locator('[data-mask="dynamic"]'),
      page.locator('[data-c="Credential"]'),
      page.locator('#totp-qr-code, #account-totp-qr, #account-recovery-codes-list, #ref-media-preview-name'),
    ];
    for (const entry of WP17_MANIFEST) {
      for (const s of SHOTS) {
        await page.setViewportSize({ width: s.width, height: s.height });
        await page.evaluate(() => {
          try {
            for (const k of Object.keys(localStorage)) {
              if (k.includes('draft')) localStorage.removeItem(k);
            }
          } catch {}
        });
        await navigateToManifestEntry(page, entry, fixtures);
        await page.mouse.move(-100, -100);
        await page.evaluate(() => {
          const ae = document.activeElement as HTMLElement | null;
          if (ae && ae !== document.body && typeof ae.blur === 'function') ae.blur();
          document.documentElement.setAttribute('data-theme', 'light');
        });

        const baselinePath = join(PLATFORM_DIR, `${entry.id}-${s.width}px-light.png`);
        const expectedBuf = readFileSync(baselinePath);
        const actualBuf = await page.screenshot({
          fullPage: false,
          animations: 'disabled',
          mask: maskLocators,
        });

        if (!actualBuf.equals(expectedBuf)) {
          try {
            await expect(page).toHaveScreenshot(`${entry.id}-${s.width}px-light.png`, {
              fullPage: false,
              animations: 'disabled',
              maxDiffPixelRatio: 0.001,
              mask: maskLocators,
            });
          } catch (err: any) {
            const msg = String(err?.message || err).split('\n').slice(0, 4).join(' | ');
            diffs.push(`${entry.id}-${s.width}px-light: ${msg}`);
          }
        }
        compared++;
      }
    }

    console.log(
      `[V35 Pixel Diff] ${compared - diffs.length}/${compared} shots matched WP-18.11 baselines within maxDiffPixelRatio 0.001 (diffs=${diffs.length}).`
    );
    expect(diffs).toEqual([]);
  });
});
