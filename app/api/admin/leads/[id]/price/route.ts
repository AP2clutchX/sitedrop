import { isAdminRequest, unauthorized } from "@/lib/auth";
import { updateLeadPrice } from "@/lib/leads";
import { parsePriceDollars } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(request))) return unauthorized();
  const { id } = await params;
  const leadId = Number(id);
  if (!Number.isInteger(leadId) || leadId < 1) return Response.json({ error: "Invalid lead." }, { status: 400 });
  let body: { price?: unknown; priceDollars?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = parsePriceDollars(body.price ?? body.priceDollars);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });
  try {
    const lead = await updateLeadPrice(leadId, parsed.cents);
    if (!lead) return Response.json({ error: "Lead not found." }, { status: 404 });
    return Response.json({ lead, priceCents: parsed.cents });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update price.";
    return Response.json({ error: message }, { status: 400 });
  }
}
