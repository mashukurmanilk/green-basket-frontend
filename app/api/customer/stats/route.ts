import { proxyAuthed } from "@/lib/proxy";

/** GET /api/customer/stats — signed-in customer's aggregated order overview. */
export async function GET() {
  return proxyAuthed("/customer/stats");
}
