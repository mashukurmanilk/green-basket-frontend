import { apiError, callBackend, toSession } from "@/lib/api";
import { createSession } from "@/lib/session";

/**
 * POST /api/auth/register — create the account through the GreenBasket API
 * and, when that succeeds, sign the user in straight away so the registration
 * form can drop them into the store instead of asking for a second sign-in.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  const fields = (body ?? {}) as Record<string, unknown>;
  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const password = typeof fields.password === "string" ? fields.password : "";
  const photoURL = typeof fields.photoURL === "string" ? fields.photoURL.trim() : "";
  const role = fields.role === "manager" ? "manager" : "user";

  if (name.length < 2 || !email || !password) {
    return apiError("Name, email and password are required.", 400);
  }

  const registered = await callBackend("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, photoURL, password, role }),
  });

  if (!registered.ok) {
    return apiError(
      registered.data.message ?? "Registration failed.",
      registered.status,
    );
  }

  // Registration itself does not issue a token — log in to open the session.
  const login = await callBackend("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  const token = login.data.token;
  const user = login.ok ? toSession(login.data.user) : null;
  if (!user || typeof token !== "string") {
    return Response.json({
      success: true,
      needsLogin: true,
      message: registered.data.message ?? "Registration successful. Please log in to continue.",
    });
  }

  await createSession({
    sub: user.id,
    name: user.name,
    email: user.email,
    photo: user.photo,
    role: user.role,
    token,
  });

  return Response.json({ success: true, user }, { status: 201 });
}
