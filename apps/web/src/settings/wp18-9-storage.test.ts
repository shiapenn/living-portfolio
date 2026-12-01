import { describe, it, expect } from 'vitest';
import { ensureBuiltinSettingsModulesRegistered, getSettingsModule } from './index.js';
import { renderAdminSettingsModulePage } from '../pages/admin/settings.js';
import { renderAdminDashboardPage } from '../pages/admin/dashboard.js';
import { renderAdminMediaPage } from '../pages/admin/media.js';

describe('WP-18.9 / WP-18.11 V24 Settings > Storage & /admin/media canaries', () => {
  const stubClient = {
    listEntries: async () => [],
    listMedia: async () => [],
    getTotalMediaBytes: async () => 0,
    settings: { get: async () => ({}) },
    system: { getProviders: async () => ({ providers: [] }) },
  } as any;

  it('[1-STORAGE-MODULE-REGISTERED] registers storage module in builtin settings registry', () => {
    ensureBuiltinSettingsModulesRegistered();
    const mod = getSettingsModule('storage');
    expect(mod).toBeDefined();
    expect(mod?.route).toBe('/admin/settings/storage');
    expect(mod?.title).toBe('Storage');
  });

  it('[2-STORAGE-PAGE-LIMITS-AND-MEDIA-SPLIT] renders Stored on, Used, Manage files link, editable limits on Storage and file list/dialogs on /admin/media', async () => {
    const html = await renderAdminSettingsModulePage(stubClient, 'storage');
    expect(html).toBeTruthy();
    expect(html).toContain('Stored on');
    expect(html).toContain('Used');
    expect(html).toContain('id="storage-usage-summary"');
    expect(html).toContain('id="storage-backend-value"');
    expect(html).toContain('href="/admin/media"');
    expect(html).toContain('id="setting-storage-max-image-mb"');
    expect(html).toContain('id="setting-storage-max-video-mb"');
    expect(html).toContain('id="setting-storage-quota-gb"');

    const mediaHtml = await renderAdminMediaPage(stubClient, { status: 'unused' });
    expect(mediaHtml).toContain('id="media-list-container"');
    expect(mediaHtml).toContain('id="btn-media-remove-unused"');
    expect(mediaHtml).toContain('id="media-delete-dialog"');
    expect(mediaHtml).toContain('id="media-prune-dialog"');
  });

  it('[3-TODAY-80PCT-QUOTA-WARNING] surfaces storage warning on Today Needs attention at >= 80% quota linking to /admin/media?status=unused', async () => {
    const htmlLow = await renderAdminDashboardPage(stubClient, { storageUsagePct: 45 });
    expect(htmlLow).not.toContain('id="att-storage-quota"');

    const htmlHigh = await renderAdminDashboardPage(stubClient, { storageUsagePct: 85 });
    expect(htmlHigh).toContain('id="att-storage-quota"');
    expect(htmlHigh).toContain('/admin/media?status=unused');
    expect(htmlHigh).toContain('85%');
  });
});
