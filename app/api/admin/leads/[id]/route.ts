import { isAdminRequest, unauthorized } from "@/lib/auth";
import { updateLeadStatus } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(request))) return unauthorized();
  const { id } = await params;
  const leadId = Number(id);
  if (!Number.isInteger(leadId) || leadId < 1) return Response.json({ error: "Invalid lead." }, { status: 400 });
  try {
    const body = (await request.json()) as { status?: string };
    const lead = await updateLeadStatus(leadId, String(body.status ?? ""));
    if (!lead) return Response.json({ error: "Lead not found." }, { status: 404 });
    return Response.json({ lead });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update status.";
    return Response.json({ error: message }, { status: 400 });
  }
}
