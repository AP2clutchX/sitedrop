import { isAdminRequest, unauthorized } from "@/lib/auth";
import { importLeads, parseImportPayload } from "@/lib/import-leads";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  try {
    const body = (await request.json()) as { payload?: string };
    const rows = parseImportPayload(String(body.payload ?? ""));
    const result = await importLeads(rows);
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import failed.";
    return Response.json({ error: message }, { status: 400 });
  }
}
