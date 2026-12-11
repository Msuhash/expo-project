import { getAccessToken } from "@/lib/auth-storage";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages[0] ?? "Request failed");
    this.name = "ApiError";
    this.status = status;
    this.messages = messages;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuth?: boolean;
}

function normalizeErrorMessages(payload: unknown, fallback: string): string[] {
  if (typeof payload === "object" && payload !== null && "message" in payload) {
    const rawMessage = (payload as { message?: unknown }).message;

    if (Array.isArray(rawMessage)) {
      const cleaned = rawMessage.filter(
        (item): item is string => typeof item === "string" && item.length > 0,
      );
      if (cleaned.length > 0) return cleaned;
    }

    if (typeof rawMessage === "string" && rawMessage.length > 0) {
      return [rawMessage];
    }
  }

  return [fallback];
}

async function request<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, headers: customHeaders, skipAuth = false, ...rest } = options;

  const headers = new Headers(customHeaders);
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth && !headers.has("Authorization")) {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...rest,
    headers,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
  });

  const rawText = await response.text();
  let parsed: unknown = undefined;

  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = rawText;
    }
  }

  if (!response.ok) {
    const messages = normalizeErrorMessages(
      parsed,
      response.statusText || `Request failed (${response.status})`,
    );
    throw new ApiError(response.status, messages);
  }

  return parsed as T;
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "POST", body }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "PATCH", body }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "PUT", body }),

  delete: <T>(
    path: string,
    options?: Omit<ApiRequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "DELETE" }),
};