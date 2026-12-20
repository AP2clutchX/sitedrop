import { clientKey, rateLimit } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getLeadBySlug } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!rateLimit(`quote:${clientKey(request)}`, 20, 60 * 60 * 1000)) {
    return Response.json({ error: "Too many requests." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as {
    slug?: string;
    name?: string;
    phone?: string;
    message?: string;
    service?: string;
    company?: string;
  } | null;
  if (!body || body.company) return Response.json({ ok: true });
  const slug = String(body.slug ?? "");
  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const service = String(body.service ?? "").trim();
  const message = String(body.message ?? "").trim();
  if (!/^[a-z0-9-]{1,90}$/.test(slug) || name.length < 2 || phone.replace(/\D/g, "").length < 10 || service.length < 2 || message.length < 4) {
    return Response.json({ error: "Please complete the form." }, { status: 400 });
  }
  const lead = await getLeadBySlug(slug);
  if (!lead) return Response.json({ error: "Business not found." }, { status: 404 });
  await sql(
    "INSERT INTO quote_requests (slug, name, phone, message, service) VALUES ($1, $2, $3, $4, $5)",
    [slug, name.slice(0, 80), phone.slice(0, 32), message.slice(0, 600), service.slice(0, 80)],
  );
  return Response.json({ ok: true });
}
