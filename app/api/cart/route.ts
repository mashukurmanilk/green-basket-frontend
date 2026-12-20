import { proxyAuthed } from "@/lib/proxy";

/**
 * GET /api/cart — the signed-in user's cart, straight from the database.
 * DELETE /api/cart — empty it.
 *
 * Both require a valid session cookie; the backend re-checks the token and
 * scopes the cart to the authenticated user.
 */
export async function GET() {
  return proxyAuthed("/cart");
}

export async function DELETE() {
  return proxyAuthed("/cart", { method: "DELETE" });
}
