"use client";

export class AdminApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Owner-panel client → /api/admin/sellbird/* (cookie auth; token stays server-side). */
export async function sellbirdApi<T = unknown>(
  path: string,
  opts: RequestInit = {},
): Promise<T> {
  if (!path.startsWith("/api/")) throw new Error("expected /api/… path");
  const rel = path.slice("/api/".length);
  const headers = new Headers(opts.headers || {});
  if (opts.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`/api/admin/sellbird/${rel}`, {
    ...opts,
    headers,
    cache: "no-store",
    credentials: "same-origin",
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text || res.statusText };
  }
  if (!res.ok) {
    const msg =
      typeof data === "object" && data && "message" in data
        ? String((data as { message: unknown }).message)
        : res.statusText;
    throw new AdminApiError(res.status, msg || `HTTP ${res.status}`);
  }
  return data as T;
}
