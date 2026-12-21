import { apiError } from "@/lib/api";
import { proxyAuthedRole } from "@/lib/proxy";

/** PATCH /api/manager/products/[id] — edit own store's product. */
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

  return proxyAuthedRole(["manager"], `/manager/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

/** DELETE /api/manager/products/[id] — delete own store's product. */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyAuthedRole(["manager"], `/manager/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
