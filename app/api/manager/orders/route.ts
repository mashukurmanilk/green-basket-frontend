import { proxyAuthedRole } from "@/lib/proxy";

/** GET /api/manager/orders — list orders belonging to the manager's store. */
export async function GET(request: Request) {
  const { search } = new URL(request.url);
  return proxyAuthedRole(["manager"], `/manager/orders${search}`);
}
