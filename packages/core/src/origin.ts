/**
 * Unified Site Origin Resolver (WP-18.13b, V79)
 *
 * Single source of truth for origin resolution across sitemap.xml, rss.xml,
 * robots.txt, and CORS headers.
 *
 * Precedence: setting (hosting.publicAddress) > env (SITE_ORIGIN) > request origin.
 */

export interface ResolveOriginInput {
  settingOrigin?: string | null;
  envOrigin?: string | null;
  requestOrigin?: string | null;
  requestUrl?: string | null;
}

export function normalizeOrigin(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function extractOriginFromUrl(url?: string | null): string | null {
  return normalizeOrigin(url);
}

/**
 * Resolves the canonical site origin using strict precedence:
 *   1. Configured setting (`hosting.publicAddress`)
 *   2. Configured environment variable (`SITE_ORIGIN`, first valid entry)
 *   3. Incoming request origin (`Origin` header or `requestUrl` origin)
 *   4. Empty string if no valid origin is provided
 */
export function resolveSiteOrigin(input: ResolveOriginInput): string {
  const fromSetting = normalizeOrigin(input.settingOrigin);
  if (fromSetting) return fromSetting;

  if (input.envOrigin && typeof input.envOrigin === 'string') {
    for (const candidate of input.envOrigin.split(',')) {
      const normalized = normalizeOrigin(candidate);
      if (normalized) return normalized;
    }
  }

  const fromReqHeader = normalizeOrigin(input.requestOrigin);
  if (fromReqHeader) return fromReqHeader;

  const fromReqUrl = extractOriginFromUrl(input.requestUrl);
  if (fromReqUrl) return fromReqUrl;

  return '';
}
