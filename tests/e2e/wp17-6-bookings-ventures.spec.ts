import { test, expect } from '@playwright/test';
import { ensureAdminLoggedIn } from './helpers.js';

test.describe.serial('WP-17.6: Bookings & Ventures (/admin/bookings, /admin/ventures)', () => {
  test('public booking appears in /admin/bookings and can be confirmed; venture created in /admin/ventures appears on /build', async ({ page }) => {
    // 1. Submit public consultation request via API
    const bookRes = await page.request.post('/api/book', {
      headers: { 'Content-Type': 'application/json' },
      data: {
        topic: 'Distributed systems review',
        visitor_name: 'Jordan Lee',
        visitor_contact: 'jordan@example.org',
        preferred_time: 'Next Tuesday afternoon',
        notes: 'Looking for architecture feedback.',
      },
    });
    expect(bookRes.status()).toBe(201);

    await ensureAdminLoggedIn(page);

    // 2. Verify booking appears in /admin/bookings and can be confirmed
    await page.goto('/admin/bookings');
    await expect(page.locator('h1')).toContainText('Bookings');
    await expect(page.locator('#bookings-list')).toContainText('Distributed systems review');
    const confirmBtn = page.locator('[data-c="Item"]:has-text("Distributed systems review") button[data-booking-status="confirmed"]').first();
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      confirmBtn.click(),
    ]);
    await expect(page.locator('[data-c="Item"]:has-text("Distributed systems review")')).toContainText('Confirmed');

    // 3. /admin/ventures redirects to /admin/entries?type=build and build entries appear on /build
    await page.goto('/admin/ventures');
    await expect(page).toHaveURL(/\/admin\/entries\?type=build/);
    await expect(page.locator('h1')).toContainText('Entries');

    const csrf = await page.evaluate(() => sessionStorage.getItem('lp_csrf_token') || '');
    const bodyMd = 'Lightweight telemetry studio for self-hosted apps.';
    const previewRes = await page.request.post('/api/entries/redaction-preview', {
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
      data: { text: bodyMd },
    });
    expect(previewRes.status()).toBe(200);
    const { redactionPreviewToken } = await previewRes.json();

    const createRes = await page.request.post('/api/entries', {
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
      data: {
        title: 'Signal Bench',
        slug: `signal-bench-${Date.now()}`,
        profile: 'build',
        visibility: 'public',
        body_md: bodyMd,
        redactionPreviewToken,
        build_meta: {
          status: 'live',
          description: bodyMd,
          primaryCta: { label: 'Open Signal Bench', url: 'https://signal-bench.example.com' },
        },
      },
    });
    expect([200, 201]).toContain(createRes.status());

    await page.goto('/build');
    await expect(page.locator('main')).toContainText('Signal Bench');
  });
});
