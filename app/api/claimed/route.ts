import { requireClaim } from "@/lib/claim";
import { getOrderBySession, saveClaimDetails } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const claim = await requireClaim(request);
    const order = await getOrderBySession(claim.sessionId);
    if (!order || order.payment_status !== "paid") {
      return Response.json({ error: "Payment is required." }, { status: 401 });
    }
    const body = (await request.json()) as {
      preferred_domain?: string;
      owner_email?: string;
      notes?: string;
    };
    const saved = await saveClaimDetails(claim.sessionId, {
      preferred_domain: String(body.preferred_domain ?? ""),
      owner_email: String(body.owner_email ?? ""),
      notes: String(body.notes ?? ""),
    });
    if (!saved) return Response.json({ error: "Order not found." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save details.";
    const status = message.includes("verified checkout") ? 401 : 400;
    return Response.json({ error: message }, { status });
  }
}
