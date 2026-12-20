/**
 * Thin server-side client for the GreenBasket backend (Express + MongoDB).
 *
 * Only route handlers under `app/api/*` should import this: they proxy the
 * browser's auth requests so the backend origin never needs to allow the
 * frontend through CORS, and so no API token ever reaches client JavaScript.
 */

import type { Session } from "@/lib/auth";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

/** The backend's response envelope: `{ success, message, ...payload }`. */
export type ApiEnvelope = {
  success?: boolean;
  message?: string;
  [key: string]: unknown;
};

export type ApiResult = {
  ok: boolean;
  status: number;
  data: ApiEnvelope;
};

/**
 * Call the backend and always resolve — network failures and empty bodies
 * become a normalised `{ success: false, message }` envelope instead of
 * throwing, matching the backend's response contract.
 */
export async function callBackend(
  path: string,
  init?: RequestInit,
): Promise<ApiResult> {
  if (!API_BASE) {
    return {
      ok: false,
      status: 503,
      data: {
        success: false,
        message: "The GreenBasket API is not configured (NEXT_PUBLIC_API_URL is empty).",
      },
    };
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });

    const body = (await res.json().catch(() => null)) as ApiEnvelope | null;

    return {
      ok: res.ok,
      status: res.status,
      data:
        body && typeof body === "object"
          ? body
          : { success: false, message: `Unexpected response from the API (${res.status}).` },
    };
  } catch {
    return {
      ok: false,
      status: 502,
      data: {
        success: false,
        message: "Could not reach the GreenBasket API. Is the backend running?",
      },
    };
  }
}

/** JSON response helper that keeps the backend's `{ success, message }` shape. */
export function apiError(message: string, status: number): Response {
  return Response.json({ success: false, message }, { status });
}

/**
 * Map the backend's `User.toPublicJSON()` payload onto the client `Session`
 * shape, or return `null` when the payload is not a usable account.
 */
export function toSession(raw: unknown): Session | null {
  if (!raw || typeof raw !== "object") return null;
  const user = raw as Record<string, unknown>;

  const id = typeof user.id === "string" ? user.id : null;
  const name = typeof user.name === "string" ? user.name : null;
  const email = typeof user.email === "string" ? user.email : null;
  const role = user.role;

  if (!id || !name || !email) return null;
  if (role !== "user" && role !== "manager" && role !== "admin") return null;

  const photo = typeof user.photoURL === "string" && user.photoURL ? user.photoURL : undefined;

  return photo ? { id, name, email, role, photo } : { id, name, email, role };
}
