import { test, expect } from '@playwright/test';

test.describe('WP-19.1a Public Shell, Shared ThemeToggle, Header & Panels (V49-V54)', () => {
  test('V49 & V50: Shared ThemeToggle icon button (44px, sun/moon swap, no text) and header structure (320 & 1280)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'load' });

    const toggle = page.locator('#theme-toggle');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('data-c', 'ThemeToggle');
    await expect(toggle).toHaveText(''); // icon-only, "Dark theme" text removed
    const box = await toggle.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);

    // Toggle swaps aria-pressed and aria-label
    const beforePressed = await toggle.getAttribute('aria-pressed');
    await toggle.click();
    const afterPressed = await toggle.getAttribute('aria-pressed');
    expect(afterPressed).not.toBe(beforePressed);

    // Desktop nav has About, Work, Writing, Build, Book (NOT Timeline/Ask, NOT tabs)
    const navLinks = await page.locator('.pub-nav-links > a:not(.pub-rss-link)').allTextContents();
    expect(navLinks).toEqual(['About', 'Work', 'Writing', 'Build', 'Book']);
    await expect(page.locator('.pub-nav-links [role="tab"]')).toHaveCount(0);

    // Timeline trigger at leading end, Ask trigger at trailing end, both real progressive-enhancement links
    const timeTrigger = page.locator('#pub-timeline-trigger');
    const askTrigger = page.locator('#pub-ask-trigger');
    await expect(timeTrigger).toHaveAttribute('href', '/timeline');
    await expect(askTrigger).toHaveAttribute('href', '/ask');
    const tBox = (await timeTrigger.boundingBox())!;
    const aBox = (await askTrigger.boundingBox())!;
    expect(tBox.x).toBeLessThan(aBox.x);

    // Compact 320px: menu button visible, opens MenuSheet, Esc closes and returns focus
    await page.setViewportSize({ width: 320, height: 640 });
    const menuBtn = page.locator('#pub-menu-btn');
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await expect(page.locator('#pub-menu-sheet')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#pub-menu-sheet')).toBeHidden();
    const focusedId = await page.evaluate(() => document.activeElement?.id);
    expect(focusedId).toBe('pub-menu-btn');
  });

  test('V51: Panels collapsed by default; >=1280 both push; 1024-1279 single push; <1024 overlay with scrim & Esc', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/work/redis-distributed-locks-2021', { waitUntil: 'load' });

    // Collapsed by default
    await expect(page.locator('#pub-time-rail')).toBeHidden();
    await expect(page.locator('#pub-ask-panel')).toBeHidden();

    // At 1280px, both can open simultaneously and push Story
    const storyWidthClosed = (await page.locator('.pub-frame-story').boundingBox())!.width;
    await page.click('#pub-timeline-trigger');
    await expect(page.locator('#pub-time-rail')).toBeVisible();
    await page.click('#pub-ask-trigger');
    await expect(page.locator('#pub-ask-panel')).toBeVisible();
    await expect(page.locator('#pub-time-rail')).toBeVisible();
    await expect.poll(async () => (await page.locator('.pub-frame-story').boundingBox())!.width).toBeLessThan(storyWidthClosed - 200);
    await expect(page.locator('#pub-ask-scope-badge')).toHaveText('About this entry');

    // At 1100px (1024-1279px tier), opening one collapses the other
    await page.setViewportSize({ width: 1100, height: 800 });
    await page.click('#pub-timeline-trigger'); // closes timeline
    await page.click('#pub-timeline-trigger'); // opens timeline -> collapses ask
    await expect(page.locator('#pub-time-rail')).toBeVisible();
    await expect(page.locator('#pub-ask-panel')).toBeHidden();

    // At 320px (< 1024px), overlay with scrim and Esc closes
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/', { waitUntil: 'load' });
    await page.click('#pub-ask-trigger');
    await expect(page.locator('#pub-ask-panel')).toBeVisible();
    await expect(page.locator('#pub-panel-scrim')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#pub-ask-panel')).toBeHidden();
    await expect(page.locator('#pub-panel-scrim')).toBeHidden();
  });
});
