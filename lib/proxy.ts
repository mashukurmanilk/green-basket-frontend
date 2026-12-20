import { apiError, callBackend } from "@/lib/api";
import { destroySession, getSessionToken } from "@/lib/session";

/**
 * Server-side helper for proxying an authenticated call to the GreenBasket
 * API: it reads the httpOnly session cookie, forwards the embedded API token
 * as a `Bearer` header and mirrors the backend's `{ success, message, … }`
 * envelope back to the browser.
 *
 * Only route handlers under `app/api/*` may import this — the browser never
 * talks to the API with a token of its own, and the API origin never needs
 * to know about the frontend's cookies.
 *
 * When the backend rejects the token (401/403 — expired, revoked or the
 * account was deactivated) the local session cookie is destroyed too, so the
 * client's next `restoreSession()` sees the sign-out.
 */
export async function proxyAuthed(path: string, init?: RequestInit): Promise<Response> {
  const token = await getSessionToken();
  if (!token) return apiError("Not signed in.", 401);

  const result = await callBackend(path, {
    ...init,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (result.status === 401 || result.status === 403) {
    await destroySession();
  }

  return Response.json(result.data, { status: result.status });
}
