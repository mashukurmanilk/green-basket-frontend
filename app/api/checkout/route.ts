import { apiError } from "@/lib/api";
import { proxyAuthed } from "@/lib/proxy";

const PHONE_RE = /^\+?[0-9][0-9\s-]{6,18}$/;

/**
 * POST /api/checkout — place an order from the signed-in user's server-side
 * cart. The backend re-prices everything from the database, reserves stock
 * and clears the cart for COD, so this handler only shapes the request and
 * forwards it with the session's Bearer token.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  const fields = (body ?? {}) as Record<string, unknown>;
  const deliveryRaw = (fields.delivery ?? {}) as Record<string, unknown>;
  const name = typeof deliveryRaw.name === "string" ? deliveryRaw.name.trim() : "";
  const phone = typeof deliveryRaw.phone === "string" ? deliveryRaw.phone.trim() : "";
  const address =
    typeof deliveryRaw.address === "string" ? deliveryRaw.address.trim() : "";
  const paymentMethod = fields.paymentMethod === "SSLCommerz" ? "SSLCommerz" : "COD";

  if (name.length < 2) return apiError("Please enter the recipient's name.", 400);
  if (!PHONE_RE.test(phone)) return apiError("Enter a valid contact number.", 400);
  if (address.length < 8) {
    return apiError("Delivery address is too short.", 400);
  }

  return proxyAuthed("/orders/checkout", {
    method: "POST",
    body: JSON.stringify({
      delivery: { name, phone, address },
      paymentMethod,
    }),
  });
}
