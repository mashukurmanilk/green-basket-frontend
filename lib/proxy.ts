import { apiError, callBackend } from "@/lib/api";
import type { Role } from "@/lib/rbac";
import { destroySession, getSession } from "@/lib/session";

/**
 * Server-side helper for proxying an authenticated call to the GreenBasket
 * API: it reads the httpOnly session cookie, optionally verifies the role,
 * forwards the embedded API token as a `Bearer` header and mirrors the
 * backend's `{ success, message, … }` envelope back to the browser.
 *
 * Only route handlers under `app/api/*` may import this — the browser never
 * talks to the API with a token of its own, and the API origin never needs
 * to know about the frontend's cookies.
 *
 * When the backend rejects the token with 401 (expired/revoked) or a
 * deactivated-account 403, the local session cookie is destroyed so the
 * client's next `restoreSession()` sees the sign-out. Role-based 403s from
 * `proxyAuthedRole()` keep the user signed in.
 */
export async function proxyAuthed(path: string, init?: RequestInit): Promise<Response> {
  const claims = await getSession();
  if (!claims) return apiError("Not signed in.", 401);

  const result = await callBackend(path, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      Authorization: `Bearer ${claims.token}`,
    },
  });

  if (result.status === 401) {
    await destroySession();
  }

  return Response.json(result.data, { status: result.status });
}

/** Same as `proxyAuthed`, plus an edge-layer role guard matching the backend. */
export async function proxyAuthedRole(
  allowedRoles: readonly Role[],
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const claims = await getSession();
  if (!claims) return apiError("Not signed in.", 401);
  if (!allowedRoles.includes(claims.role)) {
    return apiError("You do not have permission to perform this action.", 403);
  }

  const result = await callBackend(path, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      Authorization: `Bearer ${claims.token}`,
    },
  });

  if (result.status === 401) {
    await destroySession();
  }

  return Response.json(result.data, { status: result.status });
}
