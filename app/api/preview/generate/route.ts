import { clientKey, rateLimit } from "@/lib/auth";
import { createLead } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!rateLimit(`generate:${clientKey(request)}`, 12, 60 * 60 * 1000)) {
    return Response.json({ error: "Too many previews from this connection. Try again later." }, { status: 429 });
  }
  try {
    const body = (await request.json()) as {
      name?: string;
      niche?: string;
      city?: string;
      state?: string;
      phone?: string;
    };
    const lead = await createLead({
      name: String(body.name ?? ""),
      niche: String(body.niche ?? "general"),
      city: String(body.city ?? ""),
      state: String(body.state ?? ""),
      phone: String(body.phone ?? ""),
      source: "self-serve",
    });
    return Response.json({ slug: lead.slug, previewUrl: `/preview/${lead.slug}` });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create the preview.";
    return Response.json({ error: message }, { status: 400 });
  }
}
