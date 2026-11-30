import axios, { type InternalAxiosRequestConfig } from 'axios';
import type { CsrfResponse } from '@quizzy/shared';

const API_URL = import.meta.env.VITE_BACKEND_URL;
const isLocalhost = API_URL.startsWith('127.0.0.1') || API_URL.startsWith('localhost');
const protocol = isLocalhost ? 'http' : 'https';

export const CSRF_COOKIE = 'csrf_token';
export const AUTH_EXPIRED_EVENT = 'quizzy:auth-expired';

const api = axios.create({
  baseURL: `${protocol}://${API_URL}`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

type RetryableRequest = InternalAxiosRequestConfig & { _retry?: boolean };

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${encodeURIComponent(name)}=`;
  const cookie = document.cookie
    .split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith(prefix));
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}

function isAuthEndpoint(url: string | undefined): boolean {
  if (!url) return false;
  return (
    url.startsWith('/auth/login') ||
    url.startsWith('/auth/register') ||
    url.startsWith('/auth/refresh') ||
    url.startsWith('/auth/logout') ||
    url.startsWith('/auth/csrf') ||
    url.startsWith('/auth/google')
  );
}

let csrfToken: string | null = null;
let csrfRequest: Promise<string> | null = null;

export function resetCsrfToken(): void {
  csrfToken = null;
}

export function ensureCsrfCookie(): Promise<string> {
  const existing = csrfToken || readCookie(CSRF_COOKIE);
  if (existing) {
    csrfToken = existing;
    return Promise.resolve(existing);
  }

  if (!csrfRequest) {
    csrfRequest = api
      .get<CsrfResponse>('/auth/csrf')
      .then((response) => {
        csrfToken = response.data.csrfToken ?? readCookie(CSRF_COOKIE) ?? '';
        return csrfToken;
      })
      .finally(() => {
        csrfRequest = null;
      });
  }

  return csrfRequest;
}

let refreshRequest: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  if (!refreshRequest) {
    refreshRequest = ensureCsrfCookie()
      .then(() => api.post('/auth/refresh'))
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
}

api.interceptors.request.use(async (config) => {
  if (config.url?.includes('/auth/csrf')) return config;

  const token = csrfToken || (await ensureCsrfCookie());
  if (token) {
    config.headers['X-CSRF-Token'] = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryableRequest | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;

      if (await refreshSession()) {
        return api(originalRequest);
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }
    }

    if (!error.response) {
      return Promise.reject(new Error('Network error: Unable to reach server'));
    }

    return Promise.reject(error.response.data);
  }
);

export default api;
