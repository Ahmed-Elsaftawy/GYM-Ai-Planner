import type { ApiEnvelope } from "../../types/api";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
  "https://gym-ai-planner-backend.vercel.app/";
const TOKEN_KEY = "ironpulse.token";
const PROFILE_KEY = "ironpulse.profile";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const session = {
  get token() {
    return (
      window.localStorage.getItem(TOKEN_KEY) ??
      window.sessionStorage.getItem(TOKEN_KEY)
    );
  },
  set token(value: string | null) {
    window.localStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.removeItem(TOKEN_KEY);
    if (value) window.sessionStorage.setItem(TOKEN_KEY, value);
  },
  get username() {
    return window.localStorage.getItem("ironpulse.username") ?? "Athlete";
  },
  set username(value: string) {
    window.localStorage.setItem("ironpulse.username", value);
  },
  get cachedProfile() {
    const value = window.localStorage.getItem(PROFILE_KEY);
    return value ? (JSON.parse(value) as unknown) : null;
  },
  set cachedProfile(value: unknown) {
    if (value == null) window.localStorage.removeItem(PROFILE_KEY);
    else window.localStorage.setItem(PROFILE_KEY, JSON.stringify(value));
  },
  clear() {
    window.localStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem("ironpulse.username");
  },
};

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  authenticated?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(
      "API is not configured. Set VITE_API_BASE_URL and restart the app.",
      0,
    );
  }

  const { body, authenticated = false, headers, ...requestInit } = options;
  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  if (body !== undefined)
    requestHeaders.set("Content-Type", "application/json");
  if (authenticated) {
    if (!session.token)
      throw new ApiError(
        "Your session has expired. Please sign in again.",
        401,
      );
    requestHeaders.set("Authorization", `Bearer ${session.token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestInit,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Check your connection and try again.",
      0,
    );
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : "Something went wrong. Please try again.";
    if (response.status === 401) session.clear();
    throw new ApiError(message, response.status);
  }
  return payload as T;
}

export function unwrap<T>(response: ApiEnvelope<T>): T {
  return response.data;
}
