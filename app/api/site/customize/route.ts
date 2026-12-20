import { createClaimCookie, requireClaim } from "@/lib/claim";
import { customizeLead, getLeadBySlug } from "@/lib/leads";
import { getOrderBySession } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const claim = await requireClaim(request);
    const order = await getOrderBySession(claim.sessionId);
    if (!order || order.payment_status !== "paid" || !order.slug) {
      return Response.json({ error: "No paid site is attached to this checkout." }, { status: 401 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    const lead = await customizeLead(order.slug, {
      name: String(body.name ?? ""),
      tagline: String(body.tagline ?? ""),
      phone: String(body.phone ?? ""),
      email: String(body.email ?? ""),
      address: String(body.address ?? ""),
      hours: String(body.hours ?? ""),
      services: String(body.services ?? ""),
      accent_color: String(body.accent_color ?? ""),
      show_sample_gallery: body.show_sample_gallery !== false && body.show_sample_gallery !== "false",
      gallery_urls: String(body.gallery_urls ?? ""),
    });
    const fresh = lead ?? (await getLeadBySlug(order.slug));
    return Response.json(
      { lead: fresh },
      { headers: { "set-cookie": await createClaimCookie(claim.sessionId, order.slug) } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save changes.";
    const status = message.includes("verified checkout") ? 401 : 400;
    return Response.json({ error: message }, { status });
  }
}
