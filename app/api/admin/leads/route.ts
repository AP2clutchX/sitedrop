import { isAdminRequest, unauthorized } from "@/lib/auth";
import { createLead, listLeads } from "@/lib/leads";
import { previewUrlFor, publicBaseUrl } from "@/lib/public-url";
import { dmScript, emailScript, smsScript } from "@/lib/scripts";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  const leads = await listLeads();
  const origin = publicBaseUrl(request);
  return Response.json({
    leads: leads.map((lead) => {
      const previewUrl = previewUrlFor(origin, lead.slug);
      return {
        ...lead,
        previewUrl,
        sms: smsScript({ name: lead.name, previewUrl, price: formatPrice(lead.price_cents) }),
        dm: dmScript({ name: lead.name, city: lead.city, state: lead.state, previewUrl, price: formatPrice(lead.price_cents) }),
        email: emailScript({ name: lead.name, city: lead.city, state: lead.state, previewUrl, price: formatPrice(lead.price_cents) }),
      };
    }),
  }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const lead = await createLead({
      name: String(body.name ?? ""),
      niche: String(body.niche ?? ""),
      city: String(body.city ?? ""),
      state: String(body.state ?? ""),
      phone: String(body.phone ?? ""),
      address: String(body.address ?? ""),
      rating: body.rating === "" || body.rating == null ? null : Number(body.rating),
      review_count: body.review_count === "" || body.review_count == null ? null : Number(body.review_count),
      hours: String(body.hours ?? ""),
      source: "admin",
    });
    const origin = publicBaseUrl(request);
    const previewUrl = previewUrlFor(origin, lead.slug);
    return Response.json({
      lead,
      previewUrl,
      sms: smsScript({ name: lead.name, previewUrl, price: formatPrice(lead.price_cents) }),
      dm: dmScript({ name: lead.name, city: lead.city, state: lead.state, previewUrl, price: formatPrice(lead.price_cents) }),
      email: emailScript({ name: lead.name, city: lead.city, state: lead.state, previewUrl, price: formatPrice(lead.price_cents) }),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the business.";
    return Response.json({ error: message }, { status: 400 });
  }
}
