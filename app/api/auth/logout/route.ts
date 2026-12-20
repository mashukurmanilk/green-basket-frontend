import { destroySession } from "@/lib/session";

/** POST /api/auth/logout — clear the httpOnly session cookie. */
export async function POST() {
  await destroySession();
  return Response.json({ success: true, message: "Signed out." });
}
