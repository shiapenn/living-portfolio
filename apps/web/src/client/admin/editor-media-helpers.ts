export interface MediaUploadResponse {
  id?: string;
  uri?: string;
  asset?: { id: string; uri: string; mime_type: string; width?: number | null; height?: number | null };
  error?: string;
  code?: string;
  message?: string;
}

export function getCsrfToken(): string {
  try {
    const m = document.cookie.match(/(?:^|;\s*)lp_csrf=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : (sessionStorage.getItem('lp_csrf_token') || '');
  } catch {
    return '';
  }
}

export function isAllowedClientEmbedUrl(rawUrl: string, allowedHosts: string[]): { ok: boolean; url: string; host: string } {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    const isLocal = host === '127.0.0.1' || host === 'localhost';
    if (parsed.protocol !== 'https:' && !(isLocal && parsed.protocol === 'http:')) {
      return { ok: false, url: '', host };
    }
    const bare = host.replace(/^www\./, '');
    const matched = allowedHosts.some((h) => {
      const clean = h.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
      const cleanHost = clean.split(':')[0];
      if (clean.includes(':')) return parsed.host.toLowerCase() === clean;
      return host === cleanHost || bare === cleanHost;
    });
    return { ok: matched, url: matched ? parsed.toString() : '', host };
  } catch {
    return { ok: false, url: '', host: '' };
  }
}

export function mapUploadErrorMessage(status: number, data: MediaUploadResponse | null): string {
  const code = String(data?.code || '').toUpperCase();
  if (status === 0) return 'Could not upload file due to a network error. Try again.';
  if (code === 'STORAGE_QUOTA_EXCEEDED') return 'Storage quota reached. Remove unused files in Media before uploading.';
  if (code === 'FILE_TOO_LARGE' || status === 413) return 'File exceeds the upload size limit. Choose a smaller file.';
  if (code === 'UNSUPPORTED_MEDIA_TYPE' || code === 'UNPARSEABLE_IMAGE' || status === 415) {
    return 'Unsupported file type. Choose PNG, JPEG, WebP, GIF, MP4, or WebM.';
  }
  return data?.message || 'Could not upload this file. Try again.';
}

const ALERT_ICON_SVG =
  '<svg class="lp-icon lp-field-error-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';

export function setMediaFieldError(
  input: HTMLElement | null,
  message: string | null,
  scenario: 'field-validation' | 'file-validation' = 'field-validation'
): void {
  if (!input) return;
  const field = input.closest('.lp-field');
  if (!field) return;
  const errId = `${input.id}-error`;
  let errEl = document.getElementById(errId);
  const fileNameEl = input.id === 'ref-media-file' ? document.getElementById('ref-media-file-filename') : null;
  if (message) {
    field.classList.add('lp-field-has-error');
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', errId);
    if (fileNameEl) fileNameEl.classList.add('lp-is-hidden');
    if (!errEl) {
      errEl = document.createElement('p');
      errEl.id = errId;
      errEl.className = 'lp-field-error';
      errEl.setAttribute('data-purpose', 'feedback');
      if (fileNameEl && fileNameEl.parentElement) {
        fileNameEl.parentElement.appendChild(errEl);
      } else {
        field.appendChild(errEl);
      }
    }
    errEl.setAttribute('data-scenario', scenario);
    errEl.setAttribute('role', 'alert');
    errEl.classList.remove('lp-is-hidden');
    errEl.hidden = false;
    errEl.innerHTML = `${ALERT_ICON_SVG}<span>${message.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`;
  } else {
    field.classList.remove('lp-field-has-error');
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    if (fileNameEl) fileNameEl.classList.remove('lp-is-hidden');
    if (errEl) {
      errEl.textContent = '';
      errEl.removeAttribute('role');
      errEl.classList.add('lp-is-hidden');
      errEl.hidden = true;
    }
  }
}
