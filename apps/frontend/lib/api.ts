import type { ApiError } from "@portfolio/shared-types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/**
 * Thin fetch wrapper for the REST API (`/api/v1/...`). Always sends credentials so
 * the Better Auth session cookie rides along. Throws the API's typed error shape.
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}/api/v1${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const json: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const err = json as ApiError | null;
    throw new Error(err?.error?.message ?? `Request failed (${res.status})`);
  }
  return json as T;
}
