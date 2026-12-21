import { callBackend } from "@/lib/api";

/** GET /api/categories — public seeded category list with real MongoDB ids. */
export async function GET() {
  const result = await callBackend("/categories");
  return Response.json(result.data, { status: result.status });
}
