import { env } from '../config/env';

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

let currentAccessToken: string | null = null;
let refreshInFlight: Promise<string | null> | null = null;

/**
 * Keeps the shared API client in sync with the in-memory access token.
 * The refresh token remains in the httpOnly cookie managed by the backend.
 */
export function setApiAccessToken(token: string | null): void {
  currentAccessToken = token;
}

export function getApiAccessToken(): string | null {
  return currentAccessToken;
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const response = await fetch(`${env.apiUrl}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const payload: unknown = await response.json().catch(() => null);
      const token = typeof payload === 'object' && payload !== null && 'data' in payload
        ? (payload as { data?: { accessToken?: unknown } }).data?.accessToken
        : null;
      if (!response.ok || typeof token !== 'string' || !token) {
        currentAccessToken = null;
        return null;
      }
      currentAccessToken = token;
      return token;
    } catch {
      currentAccessToken = null;
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

async function request<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
  allowRefresh = true
): Promise<T> {
  if (!env.isApiConfigured) {
    throw new Error(
      'The API URL is not configured. Set VITE_API_URL to the deployed backend origin.'
    );
  }

  const { body, headers, ...requestOptions } = options;
  const isFormData = body instanceof FormData;
  const requestHeaders = new Headers(headers);

  if (!isFormData && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  // Refresh is authenticated by the httpOnly refresh cookie, not the
  // potentially expired access token. Other protected calls receive the
  // current bearer token unless the caller explicitly supplied one.
  if (
    currentAccessToken &&
    endpoint !== '/auth/refresh' &&
    !requestHeaders.has('Authorization')
  ) {
    requestHeaders.set('Authorization', `Bearer ${currentAccessToken}`);
  }

  const response = await fetch(
    `${env.apiUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`,
    {
      ...requestOptions,
      credentials: 'include',
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    }
  );

  const contentType = response.headers.get('content-type');
  let data: unknown = null;

  if (contentType?.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' &&
      data !== null &&
      'message' in data
        ? String(data.message)
        : `Request failed with status ${response.status}`;

    if (response.status === 401 && allowRefresh && endpoint !== '/auth/refresh') {
      const refreshedToken = await refreshAccessToken();
      if (refreshedToken) {
        const retryHeaders = new Headers(headers);
        retryHeaders.set('Authorization', `Bearer ${refreshedToken}`);
        return request<T>(endpoint, { ...options, headers: retryHeaders }, false);
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('scope:auth-expired'));
      }
    }
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export const api = {
  get<T>(endpoint: string, options?: ApiRequestOptions) {
    return request<T>(endpoint, {
      ...options,
      method: 'GET',
    });
  },

  post<T>(endpoint: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(endpoint, {
      ...options,
      method: 'POST',
      body,
    });
  },

  patch<T>(endpoint: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body,
    });
  },

  put<T>(endpoint: string, body?: unknown, options?: ApiRequestOptions) {
    return request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body,
    });
  },

  delete<T>(endpoint: string, options?: ApiRequestOptions) {
    return request<T>(endpoint, {
      ...options,
      method: 'DELETE',
    });
  },
};
