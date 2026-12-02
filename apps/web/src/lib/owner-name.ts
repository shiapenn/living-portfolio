/**
 * Owner Display Name Resolver (WP-18.13b, V80)
 *
 * Single function used by public header, About page, and Home <h1> to read
 * the owner display name from settings with PUBLIC_OWNER_NAME fallback.
 */
import { loadConfig } from '@living-portfolio/config';

export function resolveOwnerDisplayName(
  settings?: Record<string, unknown> | null,
  fallbackEnvName?: string
): string {
  const siteObj =
    settings && typeof settings.site === 'object' && settings.site !== null
      ? (settings.site as Record<string, unknown>)
      : null;
  const fromSite = typeof siteObj?.ownerDisplayName === 'string' ? siteObj.ownerDisplayName.trim() : '';
  if (fromSite) return fromSite;

  const fromRoot = typeof settings?.ownerDisplayName === 'string' ? settings.ownerDisplayName.trim() : '';
  if (fromRoot) return fromRoot;

  if (fallbackEnvName && fallbackEnvName.trim()) {
    return fallbackEnvName.trim();
  }
  return loadConfig().PUBLIC_OWNER_NAME;
}
