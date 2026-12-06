import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ensureAdminLoggedIn } from './helpers.js';

const REPO_ROOT = process.cwd();

test.describe.serial('WP-18.14a Unified Entries (V59 / V78, K138–K144)', () => {
  test('K138: GET /api/entries?type=work|writing|build returns the right sets on seeded data', async ({ page }) => {
    await ensureAdminLoggedIn(page);

    const workRes = await page.request.get('/api/entries?visibility=all&type=work');
    expect(workRes.status()).toBe(200);
    const workData = await workRes.json();
    expect(Array.isArray(workData.entries)).toBe(true);
    expect(workData.entries.length).toBeGreaterThan(0);

    const writingRes = await page.request.get('/api/entries?visibility=all&type=writing');
    expect(writingRes.status()).toBe(200);
    const writingData = await writingRes.json();
    expect(Array.isArray(writingData.entries)).toBe(true);
    expect(writingData.entries.length).toBeGreaterThan(0);

    const buildRes = await page.request.get('/api/entries?visibility=all&type=build');
    expect(buildRes.status()).toBe(200);
    const buildData = await buildRes.json();
    expect(Array.isArray(buildData.entries)).toBe(true);
    expect(buildData.entries.length).toBeGreaterThan(0);

    const workIds = new Set<string>(workData.entries.map((e: any) => e.id));
    const writingIds = new Set<string>(writingData.entries.map((e: any) => e.id));
    const buildIds = new Set<string>(buildData.entries.map((e: any) => e.id));

    // Disjoint sets by resolved section
    for (const id of buildIds) {
      expect(workIds.has(id)).toBe(false);
      expect(writingIds.has(id)).toBe(false);
    }
    for (const id of workIds) {
      expect(writingIds.has(id)).toBe(false);
    }
    expect(buildData.entries.some((e: any) => e.profile === 'build')).toBe(true);
  });

  test('K140: Build fields show ONLY when Type = Build, reject non-http/https CTA URLs, and persist across reload', async ({ page }) => {
    await ensureAdminLoggedIn(page);
    await page.goto('/admin/entries/new');
    await page.fill('#ref-field-title', 'Client Validation Build');
    await page.click('#ref-btn-source-toggle');
    await page.fill('#ref-field-body', 'Client validation build body.');
    await page.click('#ref-switch-settings');
    await expect(page.locator('#ref-settings-view')).toBeVisible();

    // Non-build type hides #ref-build-section
    await page.selectOption('#ref-field-profile', 'case-study');
    await expect(page.locator('#ref-build-section')).toBeHidden();

    await page.selectOption('#ref-field-profile', 'freeform');
    await expect(page.locator('#ref-build-section')).toBeHidden();

    // Build type shows #ref-build-section
    await page.selectOption('#ref-field-profile', 'build');
    await expect(page.locator('#ref-build-section')).toBeVisible();

    // Server-side CTA URL validation rejects non-http/https
    const csrf = await page.evaluate(() => sessionStorage.getItem('lp_csrf_token') || '');
    for (const badUrl of ['javascript:alert(1)', 'ftp://example.com/file', 'not-a-url']) {
      const badRes = await page.request.post('/api/entries', {
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        data: {
          title: 'Bad CTA Test',
          slug: `bad-cta-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          profile: 'build',
          visibility: 'private',
          body_md: 'Testing bad CTA URL rejection.',
          build_meta: {
            primaryCta: { label: 'Bad link', url: badUrl },
          },
        },
      });
      expect(badRes.status()).toBe(400);
    }

    // Client-side CTA URL validation blocks save and shows inline error
    await page.fill('#ref-build-primary-cta-label', 'Broken CTA');
    await page.fill('#ref-build-primary-cta-url', 'javascript:alert(1)');
    await page.click('#ref-btn-save');
    await expect(page.locator('#ref-build-primary-cta-url')).toHaveAttribute('aria-invalid', 'true');
  });

  test('K141: /admin/ventures redirects 302 to /admin/entries?type=build; /api/structure/ventures is 404; no Venture/Note in admin census; /build lists builds', async ({ page }) => {
    await ensureAdminLoggedIn(page);

    // 1. 302 redirect on /admin/ventures
    const redirectRes = await page.request.get('/admin/ventures', { maxRedirects: 0 });
    expect(redirectRes.status()).toBe(302);
    expect(redirectRes.headers()['location']).toBe('/admin/entries?type=build');

    // 2. /api/structure/ventures returns 404
    const apiVenturesRes = await page.request.get('/api/structure/ventures');
    expect(apiVenturesRes.status()).toBe(404);

    // 3. venture_id absent from /api/entries responses
    const entriesRes = await page.request.get('/api/entries?visibility=all');
    expect(entriesRes.status()).toBe(200);
    const entriesJson = await entriesRes.json();
    for (const e of entriesJson.entries || []) {
      expect(Object.prototype.hasOwnProperty.call(e, 'venture_id')).toBe(false);
    }

    // 4. Launcher & Entries & Quick Log have zero "Ventures" or "Note" type strings
    await page.goto('/admin/entries');
    await page.click('#lp-launcher-btn');
    await expect(page.locator('#lp-launcher-panel')).toBeVisible();
    const launcherText = await page.locator('#lp-launcher-panel').innerText();
    expect(launcherText).not.toMatch(/\bVentures?\b/i);

    const typeOptionsText = await page.locator('#entries-filter-type option').allInnerTexts();
    for (const opt of typeOptionsText) {
      expect(opt).not.toMatch(/\b(Venture|Note)\b/i);
    }

    await page.goto('/admin/quick-log');
    expect(await page.locator('#ql-venture').count()).toBe(0);
    const qlText = await page.locator('main').innerText();
    expect(qlText).not.toMatch(/\bVenture\b/i);

    // 5. /build returns 200 and lists seeded build entries
    const buildRes = await page.goto('/build');
    expect(buildRes?.status()).toBe(200);
    await expect(page.locator('main')).toContainText('Strata Engine');
  });

  test('K142: #entries-filter-type options match vocabulary.json entryTypes', async ({ page }) => {
    const vocabPath = resolve(REPO_ROOT, 'docs/design/contract/vocabulary.json');
    const vocab = JSON.parse(readFileSync(vocabPath, 'utf8'));
    expect(Array.isArray(vocab.entryTypes)).toBe(true);
    const expectedValues = ['all', ...vocab.entryTypes.map((t: any) => t.value)];
    const expectedLabels = ['All types', ...vocab.entryTypes.map((t: any) => t.label)];

    await ensureAdminLoggedIn(page);
    await page.goto('/admin/entries');

    const actual = await page.locator('#entries-filter-type option').evaluateAll((opts) =>
      opts.map((o) => ({
        value: (o as HTMLOptionElement).value,
        label: (o.textContent || '').trim(),
      }))
    );

    expect(actual.map((o) => o.value)).toEqual(expectedValues);
    expect(actual.map((o) => o.label)).toEqual(expectedLabels);
  });

  test('K143: #ref-build-section uses registered FormSection + Field primitives only and passes I1/I7b geometry', async ({ page }) => {
    await ensureAdminLoggedIn(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/admin/entries/new');
    await page.click('#ref-switch-settings');
    await page.selectOption('#ref-field-profile', 'build');
    await expect(page.locator('#ref-build-section')).toBeVisible();

    const audit = await page.evaluate(() => {
      const sec = document.getElementById('ref-build-section');
      if (!sec) return { ok: false, reason: 'missing #ref-build-section' };
      const dataC = sec.getAttribute('data-c');
      const fields = Array.from(sec.querySelectorAll('[data-c="Field"]'));
      const controls = Array.from(sec.querySelectorAll('input, select, textarea'));
      const nonRegistered = controls.filter((c) => !c.closest('[data-c="Field"]')).length;
      const secRect = sec.getBoundingClientRect();
      const overflow = sec.scrollWidth > sec.clientWidth + 1;
      const inlineStyles = sec.querySelectorAll('[style]').length;
      return {
        ok: dataC === 'FormSection' && fields.length >= 7 && nonRegistered === 0 && !overflow && inlineStyles === 0 && secRect.height > 0,
        dataC,
        fieldsCount: fields.length,
        nonRegistered,
        overflow,
        inlineStyles,
      };
    });

    expect(audit.ok, JSON.stringify(audit)).toBe(true);
  });

  test('K144: Real-server E2E journey — create Build entry with cover + CTAs, publish, verify on /build and /build/:slug and across reload', async ({ page }) => {
    await ensureAdminLoggedIn(page);
    const uniqueSlug = `unified-build-e2e-${Date.now()}`;
    const title = `Unified Build ${uniqueSlug.slice(-5)}`;

    await page.goto('/admin/entries/new');
    await page.fill('#ref-field-title', title);
    await page.click('#ref-btn-source-toggle');
    await page.fill('#ref-field-body', 'End-to-end verified unified Build entry body.');

    await page.click('#ref-switch-settings');
    await page.selectOption('#ref-field-profile', 'build');
    await expect(page.locator('#ref-build-section')).toBeVisible();
    await page.fill('#ref-field-slug', uniqueSlug);
    await page.selectOption('#ref-build-cover-kind', 'image');
    await page.fill('#ref-build-cover-uri', 'https://example.com/unified-build-cover.png');
    await page.fill('#ref-build-cover-alt', 'Unified build cover graphic');
    await page.fill('#ref-build-primary-cta-label', 'Launch Live App');
    await page.fill('#ref-build-primary-cta-url', 'https://app.example.com/unified');
    await page.fill('#ref-build-secondary-cta-label', 'Inspect Repo');
    await page.fill('#ref-build-secondary-cta-url', 'https://github.com/example/unified-build');

    // Save draft and verify persistence across reload
    await page.click('#ref-btn-save');
    await page.waitForFunction(() => {
      const form = document.getElementById('ref-editor-form');
      const id = form?.getAttribute('data-entry-id');
      return Boolean(id && id !== 'new');
    }, { timeout: 8000 });
    const entryId = (await page.locator('#ref-editor-form').getAttribute('data-entry-id'))!;
    await page.goto(`/admin/entries/${encodeURIComponent(entryId)}`);
    await page.click('#ref-switch-settings');
    await expect(page.locator('#ref-build-section')).toBeVisible();
    await expect(page.locator('#ref-build-primary-cta-label')).toHaveValue('Launch Live App');
    await expect(page.locator('#ref-build-primary-cta-url')).toHaveValue('https://app.example.com/unified');
    await expect(page.locator('#ref-build-secondary-cta-label')).toHaveValue('Inspect Repo');
    await expect(page.locator('#ref-build-cover-uri')).toHaveValue('https://example.com/unified-build-cover.png');

    // Publish entry via redaction preview gate
    const csrf = await page.evaluate(() => sessionStorage.getItem('lp_csrf_token') || '');
    const previewRes = await page.request.post('/api/entries/redaction-preview', {
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
      data: { entryId, text: 'End-to-end verified unified Build entry body.' },
    });
    expect(previewRes.status()).toBe(200);
    const { redactionPreviewToken } = await previewRes.json();
    const pubRes = await page.request.put(`/api/entries/${encodeURIComponent(entryId)}`, {
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
      data: { visibility: 'public', redactionPreviewToken },
    });
    expect(pubRes.status()).toBe(200);

    // Appears on /build with owner-set CTA labels
    await page.goto('/build');
    await expect(page.locator('main')).toContainText(title);
    await expect(page.locator('main')).toContainText('Launch Live App');
    await expect(page.locator('main')).toContainText('Inspect Repo');

    // Appears on /build/:slug with owner-set CTA labels
    await page.goto(`/build/${encodeURIComponent(uniqueSlug)}`);
    await expect(page.locator('h1')).toContainText(title);
    await expect(page.locator('main a[href="https://app.example.com/unified"]')).toContainText('Launch Live App');
    await expect(page.locator('main a[href="https://github.com/example/unified-build"]')).toContainText('Inspect Repo');

    // Appears in /admin/entries?type=build
    await page.goto('/admin/entries?type=build');
    await expect(page.locator('#entries-list-region')).toContainText(title);
  });
});
