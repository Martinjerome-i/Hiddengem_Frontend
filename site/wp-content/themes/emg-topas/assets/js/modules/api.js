/**
 * Centralized native fetch() API client for Hidden Gem Cafe backend.
 * Contains no secrets or hardcoded prices.
 */

const DEFAULT_TIMEOUT_MS = 12000;

export class ApiError extends Error {
	constructor(message, status = 0, code = 'api_error') {
		super(message);
		this.name = 'ApiError';
		this.status = status;
		this.code = code;
	}
}

export function getApiBaseUrl() {
	const dataEl = document.getElementById('emg-topas-data');
	if (dataEl) {
		try {
			const parsed = JSON.parse(dataEl.textContent || '{}');
			if (parsed.apiBaseUrl) {
				return String(parsed.apiBaseUrl).replace(/\/+$/, '');
			}
		} catch {
			// Ignore malformed config JSON and fall back to host detection
		}
	}
	const host = window.location.hostname;
	if (host === 'localhost' || host === '127.0.0.1') {
		return 'http://127.0.0.1:8000/api/v1';
	}
	return 'https://api.hiddengemcafe.com/api/v1';
}

export async function apiFetch(path, options = {}) {
	const {
		method = 'GET',
		body = null,
		headers = {},
		timeoutMs = DEFAULT_TIMEOUT_MS,
	} = options;

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;

	const reqHeaders = { ...headers };
	let reqBody = body;
	if (body !== null && typeof body === 'object' && !(body instanceof FormData)) {
		reqHeaders['Content-Type'] = 'application/json';
		reqBody = JSON.stringify(body);
	}

	try {
		const response = await fetch(url, {
			method,
			headers: reqHeaders,
			body: reqBody,
			signal: controller.signal,
		});

		const contentType = response.headers.get('content-type') || '';
		const isJson = contentType.includes('application/json');
		const data = isJson ? await response.json() : null;

		if (!response.ok) {
			const errMsg =
				data?.error?.message ||
				data?.detail ||
				`Request failed with status ${response.status}.`;
			const errCode = data?.error?.code || 'http_error';
			throw new ApiError(
				typeof errMsg === 'string' ? errMsg : 'Validation error. Please check your input.',
				response.status,
				errCode,
			);
		}
		return data;
	} catch (err) {
		if (err instanceof ApiError) throw err;
		if (err?.name === 'AbortError') {
			throw new ApiError('Request timed out. Please check your connection and try again.', 0, 'timeout');
		}
		throw new ApiError('Unable to reach the ordering server. Please try again shortly.', 0, 'network_error');
	} finally {
		clearTimeout(timer);
	}
}

export function fetchMenu() {
	return apiFetch('/menu');
}

export function fetchCategoryProducts(slug) {
	return apiFetch(`/categories/${encodeURIComponent(slug)}/products`);
}

export function fetchProduct(slug) {
	return apiFetch(`/products/${encodeURIComponent(slug)}`);
}

export function createOrder(payload, idempotencyKey) {
	const headers = {};
	if (idempotencyKey) {
		headers['Idempotency-Key'] = idempotencyKey;
	}
	return apiFetch('/orders', {
		method: 'POST',
		body: payload,
		headers,
	});
}

export function lookupOrder(orderNumber, token) {
	return apiFetch(`/orders/${encodeURIComponent(orderNumber)}`, {
		method: 'GET',
		headers: { 'X-Order-Token': token },
	});
}
