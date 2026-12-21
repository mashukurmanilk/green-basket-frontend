import { proxyAuthedRole } from "@/lib/proxy";

/** GET /api/manager/stats — Store Manager aggregated dashboard overview. */
export async function GET() {
  return proxyAuthedRole(["manager"], "/manager/stats");
}
