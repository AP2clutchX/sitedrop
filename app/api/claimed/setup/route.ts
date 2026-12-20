import { createClaimCookie, requireClaim } from "@/lib/claim";
import { sql } from "@/lib/db";
import { createLead, getLeadBySlug, publishLead } from "@/lib/leads";
import { getOrderBySession } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const claim = await requireClaim(request);
    const order = await getOrderBySession(claim.sessionId);
    if (!order || order.payment_status !== "paid") {
      return Response.json({ error: "Payment is required before publishing." }, { status: 402 });
    }
    if (order.slug) {
      const existing = await getLeadBySlug(order.slug);
      return Response.json({ lead: existing });
    }
    const body = (await request.json()) as Record<string, unknown>;
    const lead = await createLead({
      name: String(body.name ?? ""),
      niche: String(body.niche ?? "general").trim().toLowerCase().replace(/\s+/g, "-"),
      city: String(body.city ?? ""),
      state: String(body.state ?? ""),
      phone: String(body.phone ?? ""),
      source: "checkout",
      status: "Delivered",
    });
    await publishLead(lead.slug);
    await sql(
      "UPDATE orders SET lead_id = $2, slug = $3, business_name = $4 WHERE stripe_session_id = $1",
      [claim.sessionId, lead.id, lead.slug, lead.name],
    );
    const published = await getLeadBySlug(lead.slug);
    return Response.json(
      { lead: published },
      { headers: { "set-cookie": await createClaimCookie(claim.sessionId, lead.slug) } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not publish the site.";
    const status = message.includes("verified checkout") ? 401 : 400;
    return Response.json({ error: message }, { status });
  }
}
