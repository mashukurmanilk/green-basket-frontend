import { apiError, callBackend, toSession } from "@/lib/api";
import { createSession } from "@/lib/session";

/**
 * POST /api/auth/login — validate credentials against the GreenBasket API,
 * then mint the httpOnly session cookie with `jsonwebtoken`.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  const fields = (body ?? {}) as Record<string, unknown>;
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const password = typeof fields.password === "string" ? fields.password : "";

  if (!email || !password) {
    return apiError("Email and password are required.", 400);
  }

  const result = await callBackend("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  const token = result.data.token;
  if (!result.ok || typeof token !== "string") {
    return apiError(result.data.message ?? "Login failed.", result.status);
  }

  const user = toSession(result.data.user);
  if (!user) {
    return apiError("The API returned an unexpected account payload.", 502);
  }

  await createSession({
    sub: user.id,
    name: user.name,
    email: user.email,
    photo: user.photo,
    role: user.role,
    token,
  });

  return Response.json({ success: true, user });
}
