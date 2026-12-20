import { apiError } from "@/lib/api";
import { proxyAuthed } from "@/lib/proxy";

type RouteContext = { params: Promise<{ productId: string }> };

const itemPath = (productId: string) =>
  `/cart/items/${encodeURIComponent(productId)}`;

/**
 * PATCH /api/cart/items/:productId — set an item's quantity (`{ qty }`).
 * DELETE /api/cart/items/:productId — remove one item.
 *
 * Both act on the signed-in user's cart only; the backend re-checks the
 * token, the product and the ownership on every call.
 */
export async function PATCH(request: Request, { params }: RouteContext) {
  const { productId } = await params;
  if (!productId) return apiError("A product id is required.", 400);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  const qty = (body as Record<string, unknown> | null)?.qty;
  if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > 999) {
    return apiError("Quantity must be between 1 and 999.", 400);
  }

  return proxyAuthed(itemPath(productId), {
    method: "PATCH",
    body: JSON.stringify({ qty }),
  });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { productId } = await params;
  if (!productId) return apiError("A product id is required.", 400);

  return proxyAuthed(itemPath(productId), { method: "DELETE" });
}
