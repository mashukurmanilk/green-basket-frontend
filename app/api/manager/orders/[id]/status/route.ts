import { apiError } from "@/lib/api";
import { proxyAuthedRole } from "@/lib/proxy";

/** PATCH /api/manager/orders/[id]/status — transition own store's order status. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  return proxyAuthedRole(
    ["manager"],
    `/manager/orders/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(body),
    },
  );
}
