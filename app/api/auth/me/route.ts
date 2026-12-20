import { apiError, callBackend, toSession } from "@/lib/api";
import { createSession, destroySession, getSession } from "@/lib/session";

/**
 * GET /api/auth/me — the client restores its session from this on every page
 * load. The httpOnly cookie proves the session was minted by us, and the API
 * token it carries is then verified by the backend against the database
 * (`GET /auth/me`), so deleted or deactivated accounts and role changes are
 * reflected immediately instead of living on for the cookie's lifetime.
 */
export async function GET() {
  const claims = await getSession();
  if (!claims) return apiError("Not signed in.", 401);

  const result = await callBackend("/auth/me", {
    headers: { Authorization: `Bearer ${claims.token}` },
  });

  // Expired / revoked token, or the account was deleted or deactivated.
  if (result.status === 401 || result.status === 403) {
    await destroySession();
    return apiError("Your session is no longer valid. Please log in again.", 401);
  }

  // Backend unreachable or not configured: the session itself is intact, so
  // report "unknown" rather than signing the user out over a network blip.
  if (!result.ok) {
    return apiError(
      result.data.message ??
        "Could not verify your session with the GreenBasket API.",
      503,
    );
  }

  const user = toSession(result.data.user);
  if (!user) {
    await destroySession();
    return apiError("Your session is no longer valid. Please log in again.", 401);
  }

  // Keep the cookie's copy of the profile in step with the database (a
  // renamed user or a role change must not linger until the next login).
  if (
    user.name !== claims.name ||
    user.email !== claims.email ||
    user.role !== claims.role ||
    user.photo !== claims.photo
  ) {
    await createSession({
      sub: user.id,
      name: user.name,
      email: user.email,
      photo: user.photo,
      role: user.role,
      token: claims.token,
    });
  }

  return Response.json({ success: true, user });
}
