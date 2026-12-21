import { proxyAuthedRole } from "@/lib/proxy";

/** GET /api/admin/managers — list all Store Managers with their store info. */
export async function GET(request: Request) {
  const { search } = new URL(request.url);
  return proxyAuthedRole(["admin"], `/admin/managers${search}`);
}
