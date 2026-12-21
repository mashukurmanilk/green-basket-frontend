import { apiError, callBackend, toSession } from "@/lib/api";
import { createSession, destroySession, getSession } from "@/lib/session";

/**
 * PATCH /api/users/me — update the signed-in user's own profile (name,
 * photoURL, optional password) and keep the httpOnly `gb_session` cookie
 * synced with the updated database record.
 */
export async function PATCH(request: Request) {
  const claims = await getSession();
  if (!claims) return apiError("Not signed in.", 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  const fields = (body ?? {}) as Record<string, unknown>;
  const payload: Record<string, string> = {};
  if (typeof fields.name === "string") payload.name = fields.name.trim();
  if (typeof fields.photoURL === "string") payload.photoURL = fields.photoURL.trim();
  if (typeof fields.password === "string" && fields.password.length > 0) {
    payload.password = fields.password;
  }

  if (Object.keys(payload).length === 0) {
    return apiError("Provide at least one field to update.", 400);
  }

  const result = await callBackend("/users/me", {
    method: "PATCH",
    headers: { Authorization: `Bearer ${claims.token}` },
    body: JSON.stringify(payload),
  });

  if (result.status === 401) {
    await destroySession();
    return apiError("Your session expired. Please log in again.", 401);
  }

  if (!result.ok) {
    return Response.json(result.data, { status: result.status });
  }

  const user = toSession(result.data.user);
  if (user) {
    await createSession({
      sub: user.id,
      name: user.name,
      email: user.email,
      photo: user.photo,
      role: user.role,
      token: claims.token,
    });
    return Response.json({
      success: true,
      message: result.data.message ?? "Profile updated",
      user,
    });
  }

  return Response.json(result.data, { status: result.status });
}
