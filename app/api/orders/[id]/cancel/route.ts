import { proxyAuthed } from "@/lib/proxy";

/** PATCH /api/orders/[id]/cancel — cancel own Pending order (BR-7). */
export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyAuthed(`/orders/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  });
}
