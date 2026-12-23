/**
 * Admin Panel API Client.
 * Stores Bearer JWT strictly in memory (never in localStorage).
 */

let accessToken = null;
let onUnauthorizedCb = null;

export function getApiBaseUrl() {
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return 'http://127.0.0.1:8000/api/v1';
  }
  return 'https://gemapi.luvvite.shop/api/v1';
}

export function setAuthToken(token) {
  accessToken = token || null;
}

export function getAuthToken() {
  return accessToken;
}

export function setOnUnauthorized(cb) {
  onUnauthorizedCb = cb;
}

export async function adminFetch(path, options = {}) {
  const { method = 'GET', body = null, suppressUnauthorized = false } = options;
  const headers = {};
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  let reqBody = body;
  if (body !== null && typeof body === 'object') {
    headers['Content-Type'] = 'application/json';
    reqBody = JSON.stringify(body);
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: reqBody,
  });

  const data = (res.headers.get('content-type') || '').includes('application/json')
    ? await res.json()
    : null;

  if (res.status === 401) {
    accessToken = null;
    if (!suppressUnauthorized && onUnauthorizedCb) onUnauthorizedCb();
    throw new Error(data?.error?.message || data?.detail || 'Session expired. Please sign in again.');
  }

  if (!res.ok) {
    const msg = data?.error?.message || data?.detail || `Request failed (${res.status})`;
    const err = new Error(typeof msg === 'string' ? msg : 'Validation failed.');
    err.status = res.status;
    throw err;
  }

  return data;
}
