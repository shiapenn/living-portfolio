/**
 * Browser Admin API Request Helper with CSRF Hydration & Single Retry (WP-18.13b, V69)
 */

export async function hydrateCsrfToken(): Promise<string> {
  try {
    const res = await fetch('/api/auth/session', { credentials: 'same-origin' });
    if (res.ok) {
      const data = (await res.json().catch(() => ({}))) as { csrfToken?: string };
      if (data?.csrfToken) {
        sessionStorage.setItem('lp_csrf_token', data.csrfToken);
        return data.csrfToken;
      }
    }
  } catch {
    // Ignore storage/network errors
  }
  try {
    return sessionStorage.getItem('lp_csrf_token') || '';
  } catch {
    return '';
  }
}

export async function apiRequest<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const method = String(options.method || 'GET').toUpperCase();
  const isMutating = method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';
  let csrf = '';
  try {
    csrf = sessionStorage.getItem('lp_csrf_token') || '';
  } catch {
    csrf = '';
  }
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
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (
    isMutating &&
    res.status === 403 &&
    data &&
    (data.code === 'CSRF_INVALID' || String(data.error || '').toLowerCase().includes('csrf'))
  ) {
    const fresh = await hydrateCsrfToken();
    if (fresh) {
      res = await fetch(url, { credentials: 'same-origin', ...options, headers: buildHeaders(fresh) });
      try {
        data = await res.json();
      } catch {
        data = null;
      }
    }
  }
  return { ok: res.ok, status: res.status, data };
}
