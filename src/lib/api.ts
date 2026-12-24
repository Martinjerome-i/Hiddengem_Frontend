/**
 * Centralized native fetch() API client for Hidden Gem Cafe backend.
 * Contains no secrets or hardcoded prices.
 */

const DEFAULT_TIMEOUT_MS = 12000;

export interface ApiProduct {
  id: number;
  slug: string;
  name: string;
  price: string | number;
  is_available: boolean;
  image_url?: string | null;
  description?: string | null;
}

export interface ApiCategory {
  id: number;
  slug: string;
  name: string;
  image_url?: string | null;
  products: ApiProduct[];
}

export interface MenuResponse {
  categories: ApiCategory[];
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  customer_notes: string | null;
  latitude: string;
  longitude: string;
  items: Array<{ product_id: number; quantity: number }>;
}

export interface OrderItemResponse {
  product_name_snapshot: string;
  quantity: number;
  line_total: string | number;
}

export interface OrderResponse {
  order_number: string;
  status: string;
  payment_method: string;
  payment_status: string;
  subtotal: string | number;
  delivery_distance_km: string | number;
  delivery_fee: string | number;
  total_amount: string | number;
  customer_name?: string;
  customer_phone_masked?: string;
  lookup_token?: string;
  items?: OrderItemResponse[];
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 0, code = "api_error") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const dataEl = document.getElementById("emg-topas-data");
    if (dataEl) {
      try {
        const parsed = JSON.parse(dataEl.textContent || "{}") as {
          apiBaseUrl?: string;
        };
        if (parsed.apiBaseUrl) {
          return String(parsed.apiBaseUrl).replace(/\/+$/, "");
        }
      } catch {
        // Ignore malformed config JSON and fall back to env/host detection
      }
    }
  }

  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envUrl) {
    return envUrl.replace(/\/+$/, "");
  }

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://127.0.0.1:8000/api/v1";
    }
  }

  return "https://gemapi.luvvite.shop/api/v1";
}

interface ApiFetchOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body = null,
    headers = {},
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const url = `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  const reqHeaders: Record<string, string> = { ...headers };
  let reqBody: BodyInit | undefined;
  if (body !== null && body !== undefined) {
    if (typeof body === "object" && !(body instanceof FormData)) {
      reqHeaders["Content-Type"] = "application/json";
      reqBody = JSON.stringify(body);
    } else {
      reqBody = body as BodyInit;
    }
  }

  try {
    const response = await fetch(url, {
      method,
      headers: reqHeaders,
      body: reqBody,
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      const errMsg =
        data?.error?.message ||
        data?.detail ||
        `Request failed with status ${response.status}.`;
      const errCode = data?.error?.code || "http_error";
      throw new ApiError(
        typeof errMsg === "string"
          ? errMsg
          : "Validation error. Please check your input.",
        response.status,
        errCode,
      );
    }
    return data as T;
  } catch (err: unknown) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(
        "Request timed out. Please check your connection and try again.",
        0,
        "timeout",
      );
    }
    throw new ApiError(
      "Unable to reach the ordering server. Please try again shortly.",
      0,
      "network_error",
    );
  } finally {
    clearTimeout(timer);
  }
}

export function fetchMenu(): Promise<MenuResponse> {
  return apiFetch<MenuResponse>("/menu");
}

export function fetchCategoryProducts(slug: string): Promise<unknown> {
  return apiFetch(`/categories/${encodeURIComponent(slug)}/products`);
}

export function fetchProduct(slug: string): Promise<unknown> {
  return apiFetch(`/products/${encodeURIComponent(slug)}`);
}

export function createOrder(
  payload: CreateOrderPayload,
  idempotencyKey?: string | null,
): Promise<OrderResponse> {
  const headers: Record<string, string> = {};
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }
  return apiFetch<OrderResponse>("/orders", {
    method: "POST",
    body: payload,
    headers,
  });
}

export function lookupOrder(
  orderNumber: string,
  token: string,
): Promise<OrderResponse> {
  return apiFetch<OrderResponse>(`/orders/${encodeURIComponent(orderNumber)}`, {
    method: "GET",
    headers: { "X-Order-Token": token },
  });
}
