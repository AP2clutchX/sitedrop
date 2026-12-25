import { notFound } from "next/navigation";
import { BusinessSite } from "@/components/BusinessSite";
import { getLeadBySlug } from "@/lib/leads";
import { buildFaviconDataUri } from "@/lib/og-image";
import { buildSiteModel } from "@/lib/site-model";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead?.published) return { title: "Site not found" };
  const title = `${lead.name} · ${lead.city}, ${lead.state}`;
  const description = `${lead.name} in ${lead.city}, ${lead.state}. Call ${lead.phone}.`;
  const icon = buildFaviconDataUri(lead.name, lead.niche, lead.accent_color);
  return {
    title,
    description,
    icons: { icon },
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function LiveSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead?.published) notFound();
  return <BusinessSite site={buildSiteModel(lead)} mode="live" />;
}
