import { proxyAuthedRole } from "@/lib/proxy";

/** GET /api/admin/stats — Admin platform-wide aggregated statistics. */
export async function GET() {
  return proxyAuthedRole(["admin"], "/admin/stats");
}
