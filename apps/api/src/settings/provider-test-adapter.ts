/**
 * Provider Connection Test Adapter (WP-18.13b, V68)
 *
 * Validates external provider credentials via an injected fetch implementation
 * and maps HTTP/network failures to deterministic reason codes and plain copy.
 */

export type ProviderTestFetch = typeof fetch;

export type ProviderFailureReason =
  | 'missing_key'
  | 'unauthorized'
  | 'forbidden'
  | 'rate_limited'
  | 'model_not_found'
  | 'provider_error'
  | 'network_error'
  | 'unsupported_provider';

export const PROVIDER_FAILURE_COPY: Record<ProviderFailureReason, string> = {
  missing_key: 'Enter an API key to test this provider.',
  unauthorized: 'The API key was rejected by the provider. Check the key and try again.',
  forbidden: 'This API key does not have permission for the selected model.',
  rate_limited: 'The provider rate-limited this check. Wait a moment and try again.',
  model_not_found: 'The selected model was not found on this provider.',
  provider_error: 'The provider service returned an error. Try again shortly.',
  network_error: 'Could not reach the provider service. Check your connection and try again.',
  unsupported_provider: 'This provider is not supported.',
};

export interface ProviderTestInput {
  providerId: string;
  apiKey?: string;
  model?: string;
  baseUrl?: string;
  fetchFn?: ProviderTestFetch;
}

export interface ProviderTestResult {
  ok: boolean;
  reason?: ProviderFailureReason;
  message?: string;
  httpStatus?: number;
}

function mapHttpStatusToReason(status: number): ProviderFailureReason {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'model_not_found';
  if (status === 429) return 'rate_limited';
  return 'provider_error';
}

export async function testProviderConnection(input: ProviderTestInput): Promise<ProviderTestResult> {
  const providerId = (input.providerId || '').trim().toLowerCase();
  const apiKey = (input.apiKey || '').trim();
  const fetchFn: ProviderTestFetch = input.fetchFn ?? globalThis.fetch;

  if (providerId === 'local') {
    return { ok: true };
  }

  let endpoint = '';
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (providerId === 'openai') {
    if (!apiKey) {
      return { ok: false, reason: 'missing_key', message: PROVIDER_FAILURE_COPY.missing_key };
    }
    const base = (input.baseUrl || process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
    endpoint = `${base}/models`;
    headers.Authorization = `Bearer ${apiKey}`;
  } else if (providerId === 'anthropic') {
    if (!apiKey) {
      return { ok: false, reason: 'missing_key', message: PROVIDER_FAILURE_COPY.missing_key };
    }
    const base = (input.baseUrl || process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1').replace(/\/+$/, '');
    endpoint = `${base}/models`;
    headers['x-api-key'] = apiKey;
    headers['anthropic-version'] = '2023-06-01';
  } else if (providerId === 'ollama') {
    const rawBase = (input.baseUrl || process.env.OLLAMA_BASE_URL || '').trim();
    if (!rawBase) {
      return { ok: false, reason: 'network_error', message: PROVIDER_FAILURE_COPY.network_error };
    }
    const base = rawBase.replace(/\/+$/, '');
    endpoint = `${base}/api/tags`;
  } else {
    return { ok: false, reason: 'unsupported_provider', message: PROVIDER_FAILURE_COPY.unsupported_provider };
  }

  try {
    const res = await fetchFn(endpoint, { method: 'GET', headers });
    if (res.ok) {
      return { ok: true, httpStatus: res.status };
    }
    const reason = mapHttpStatusToReason(res.status);
    return {
      ok: false,
      reason,
      message: PROVIDER_FAILURE_COPY[reason],
      httpStatus: res.status,
    };
  } catch {
    return {
      ok: false,
      reason: 'network_error',
      message: PROVIDER_FAILURE_COPY.network_error,
    };
  }
}
