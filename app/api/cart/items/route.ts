import { apiError } from "@/lib/api";
import { proxyAuthed } from "@/lib/proxy";

/**
 * POST /api/cart/items — add a product to the signed-in user's cart
 * (`{ productId, qty }`). The backend validates the id, the stock level and
 * the single-store rule authoritatively; its response carries the
 * authoritative cart back to the client.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  const fields = (body ?? {}) as Record<string, unknown>;
  const productId = typeof fields.productId === "string" ? fields.productId.trim() : "";
  const qty = typeof fields.qty === "number" ? fields.qty : 1;

  if (!productId) return apiError("A product id is required.", 400);
  if (!Number.isInteger(qty) || qty < 1 || qty > 999) {
    return apiError("Quantity must be between 1 and 999.", 400);
  }

  return proxyAuthed("/cart/items", {
    method: "POST",
    body: JSON.stringify({ productId, qty }),
  });
}
