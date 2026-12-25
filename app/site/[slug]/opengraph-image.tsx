import { getLeadBySlug } from "@/lib/leads";
import { renderSiteOgImage } from "@/lib/og-image";
import { buildSiteModel } from "@/lib/site-model";

export const runtime = "nodejs";
export const alt = "Local business website";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead?.published) {
    return new Response("Not found", { status: 404 });
  }
  return renderSiteOgImage(buildSiteModel(lead), "live");
}
