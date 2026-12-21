import { proxyAuthedRole } from "@/lib/proxy";

/** GET /api/admin/transactions — paginated payment transactions with status filter. */
export async function GET(request: Request) {
  const { search } = new URL(request.url);
  return proxyAuthedRole(["admin"], `/admin/transactions${search}`);
}
