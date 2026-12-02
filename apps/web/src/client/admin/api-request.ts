/**
 * Browser Admin API Request Helper with CSRF Hydration & Single Retry (WP-18.13b V69, WP-18.13c V86)
 */

const CSRF_KEY = 'lp_csrf_token';

export function getCachedCsrfToken(): string {
  try {
    const m = typeof document !== 'undefined' ? document.cookie.match(/(?:^|;\s*)lp_csrf=([^;]+)/) : null;
    if (m) return decodeURIComponent(m[1]);
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(CSRF_KEY) || '' : '';
  } catch {
    return '';
  }
}

export async function hydrateCsrfToken(): Promise<string> {
  try {
    const res = await fetch('/api/auth/session', { credentials: 'same-origin' });
    if (res.ok) {
      const data = (await res.json().catch(() => ({}))) as { csrfToken?: string };
      if (data?.csrfToken) {
        sessionStorage.setItem(CSRF_KEY, data.csrfToken);
        return data.csrfToken;
      }
    }
  } catch {
    // Ignore storage/network errors
  }
  return getCachedCsrfToken();
}

export async function fetchWithCsrf(url: string, options: RequestInit = {}): Promise<Response> {
  const method = String(options.method || 'GET').toUpperCase();
  const isMutating = method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';
  let csrf = getCachedCsrfToken();
  if (isMutating && !csrf) {
    csrf = await hydrateCsrfToken();
  }
  const buildHeaders = (token: string) => {
    const h = new Headers(options.headers || {});
    if (token) h.set('X-CSRF-Token', token);
    if (!h.has('Content-Type') && options.body && typeof options.body === 'string') {
      h.set('Content-Type', 'application/json');
    }
    return h;
  };
  let res = await fetch(url, { credentials: 'same-origin', ...options, headers: buildHeaders(csrf) });
  if (isMutating && res.status === 403) {
    const errData = await res.clone().json().catch(() => null);
    if (
      errData &&
      (errData.code === 'CSRF_INVALID' || String(errData.error || '').toLowerCase().includes('csrf'))
    ) {
      const fresh = await hydrateCsrfToken();
      if (fresh) {
        res = await fetch(url, { credentials: 'same-origin', ...options, headers: buildHeaders(fresh) });
      }
    }
  }
  return res;
}

export async function apiRequest<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const res = await fetchWithCsrf(url, options);
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { ok: res.ok, status: res.status, data };
}
