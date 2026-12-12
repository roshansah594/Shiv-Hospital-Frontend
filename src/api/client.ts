// ─────────────────────────────────────────────
// Centralized API Client
// ─────────────────────────────────────────────

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export class ApiError extends Error {
  public statusCode: number;
  public errors?: unknown[];

  constructor(message: string, statusCode: number, errors?: unknown[]) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
  responseType?: 'json' | 'blob';
}

let refreshPromise: Promise<string | null> | null = null;

function clearStoredAuth() {
  localStorage.removeItem('shiv_token');
  localStorage.removeItem('shiv_user');
  sessionStorage.removeItem('shiv_token');
  sessionStorage.removeItem('shiv_user');
  window.dispatchEvent(new CustomEvent('shiv-auth-expired'));
}

async function tryRefreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) return null;
        const json = await res.json().catch(() => null);
        const newToken: string | null = json?.data?.accessToken ?? json?.accessToken ?? null;
        if (!newToken) return null;

        if (localStorage.getItem('shiv_token')) {
          localStorage.setItem('shiv_token', newToken);
        } else if (sessionStorage.getItem('shiv_token')) {
          sessionStorage.setItem('shiv_token', newToken);
        } else {
          localStorage.setItem('shiv_token', newToken);
        }
        return newToken;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, responseType = 'json', ...customConfig } = options;
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  let url = `${API_BASE_URL}${normalizedEndpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const token = localStorage.getItem('shiv_token') || sessionStorage.getItem('shiv_token');

  const isFormData = typeof FormData !== 'undefined' && customConfig.body instanceof FormData;
  const defaultHeaders: Record<string, string> = isFormData ? {} : {
    'Content-Type': 'application/json',
  };

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  let response = await fetch(url, {
    credentials: 'include',
    ...customConfig,
    headers: {
      ...defaultHeaders,
      ...headers,
    },
  });

  if (
    response.status === 401 &&
    token &&
    !normalizedEndpoint.startsWith('/auth/login') &&
    !normalizedEndpoint.startsWith('/auth/refresh')
  ) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      response = await fetch(url, {
        credentials: 'include',
        ...customConfig,
        headers: {
          ...defaultHeaders,
          ...headers,
          Authorization: `Bearer ${newToken}`,
        },
      });
    } else {
      clearStoredAuth();
    }
  }

  if (response.status === 204) {
    return null as T;
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new ApiError(
      data.message || 'An error occurred while communicating with the server',
      response.status,
      data.errors
    );
  }

  if (responseType === 'blob') {
    return await response.blob() as T;
  }

  const data = await response.json().catch(() => ({}));

  // If backend wraps in { success: true, data: ... }
  if (data && typeof data === 'object' && 'data' in data && 'success' in data) {
    return data.data as T;
  }

  return data as T;
}
