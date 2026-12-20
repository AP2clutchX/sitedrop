import { isAdminRequest, unauthorized } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
