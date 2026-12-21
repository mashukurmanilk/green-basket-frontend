import { proxyAuthed } from "@/lib/proxy";

/** GET /api/orders/my — signed-in user's paginated order history. */
export async function GET(request: Request) {
  const { search } = new URL(request.url);
  return proxyAuthed(`/orders/my${search}`);
}
