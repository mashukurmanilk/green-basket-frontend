import { apiError } from "@/lib/api";
import { proxyAuthed } from "@/lib/proxy";

/** POST /api/uploads/image — proxy base64 image uploads through the backend. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid request body.", 400);
  }

  return proxyAuthed("/uploads/image", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
