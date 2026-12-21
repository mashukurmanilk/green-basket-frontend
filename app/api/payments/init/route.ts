import { apiError } from "@/lib/api";
import { proxyAuthed } from "@/lib/proxy";

/**
 * POST /api/payments/init — create an SSLCommerz payment session for an
 * existing online order and return `{ gatewayURL, tranId, amount }`.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  const fields = (body ?? {}) as Record<string, unknown>;
  const orderId = typeof fields.orderId === "string" ? fields.orderId.trim() : "";
  if (!orderId) return apiError("Order ID is required.", 400);

  return proxyAuthed("/payments/init", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
}
