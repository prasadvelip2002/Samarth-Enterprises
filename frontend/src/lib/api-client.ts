import { ApiResponse, AuthResponse } from "@/types/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const TOKEN_KEY = "samarth_access_token";
const REFRESH_KEY = "samarth_refresh_token";
const GUEST_CART_KEY = "samarth_guest_cart_token";

export class ApiError extends Error {
  status: number;
  errors?: string[];

  constructor(message: string, status: number, errors?: string[]) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredTokens() {
  if (typeof window === "undefined") return { accessToken: null, refreshToken: null };
  return {
    accessToken: localStorage.getItem(TOKEN_KEY),
    refreshToken: localStorage.getItem(REFRESH_KEY),
  };
}

export function setStoredTokens(accessToken: string, refreshToken: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearStoredTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function getOrCreateGuestToken(): string {
  if (typeof window === "undefined") return "";
  let token = localStorage.getItem(GUEST_CART_KEY);
  if (!token) {
    token = `guest_${crypto.randomUUID().replace(/-/g, "")}`;
    localStorage.setItem(GUEST_CART_KEY, token);
  }
  return token;
}

async function tryRefreshAccessToken(): Promise<string | null> {
  const { accessToken, refreshToken } = getStoredTokens();
  if (!accessToken || !refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken, refreshToken }),
    });
    if (!res.ok) {
      clearStoredTokens();
      return null;
    }
    const json: ApiResponse<AuthResponse> = await res.json();
    if (json.success && json.data) {
      setStoredTokens(json.data.accessToken, json.data.refreshToken);
      return json.data.accessToken;
    }
    clearStoredTokens();
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, headers, ...rest } = options;
  const { accessToken } = getStoredTokens();

  const reqHeaders = new Headers(headers);
  if (!(rest.body instanceof FormData) && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json");
  }
  if (!skipAuth && accessToken) {
    reqHeaders.set("Authorization", `Bearer ${accessToken}`);
  }

  let response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: reqHeaders,
  });

  if (response.status === 401 && !skipAuth && accessToken) {
    const newAccessToken = await tryRefreshAccessToken();
    if (newAccessToken) {
      reqHeaders.set("Authorization", `Bearer ${newAccessToken}`);
      response = await fetch(`${API_BASE}${path}`, {
        ...rest,
        headers: reqHeaders,
      });
    }
  }

  const text = await response.text();
  let parsed: ApiResponse<T> | null = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }

  if (!response.ok || (parsed && !parsed.success)) {
    throw new ApiError(
      parsed?.message || `Request failed with status ${response.status}`,
      response.status,
      parsed?.errors
    );
  }

  return (parsed ? parsed.data : ({} as T));
}
