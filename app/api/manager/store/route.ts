import { apiError } from "@/lib/api";
import { proxyAuthedRole } from "@/lib/proxy";

/** GET /api/manager/store — manager's own store profile. */
export async function GET() {
  return proxyAuthedRole(["manager"], "/manager/store");
}

/** PATCH /api/manager/store — update manager's own store profile. */
export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  return proxyAuthedRole(["manager"], "/manager/store", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}
