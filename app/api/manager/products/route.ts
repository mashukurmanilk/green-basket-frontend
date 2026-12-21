import { apiError } from "@/lib/api";
import { proxyAuthedRole } from "@/lib/proxy";

/** GET /api/manager/products — list only the authenticated manager's products. */
export async function GET(request: Request) {
  const { search } = new URL(request.url);
  return proxyAuthedRole(["manager"], `/manager/products${search}`);
}

/** POST /api/manager/products — create a product in the manager's own store. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  return proxyAuthedRole(["manager"], "/manager/products", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
