import { apiError } from "@/lib/api";
import { proxyAuthedRole } from "@/lib/proxy";

/** PATCH /api/admin/managers/[id]/status — activate or deactivate a manager. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  return proxyAuthedRole(
    ["admin"],
    `/admin/managers/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(body),
    },
  );
}
