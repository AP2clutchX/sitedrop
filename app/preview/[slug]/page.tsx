import { notFound } from "next/navigation";
import { BusinessSite } from "@/components/BusinessSite";
import { getLeadBySlug } from "@/lib/leads";
import { buildFaviconDataUri } from "@/lib/og-image";
import { buildSiteModel } from "@/lib/site-model";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead) return { title: "Preview not found", robots: { index: false, follow: false } };
  const title = `${lead.name} — Website Preview`;
  const description = `Custom phone-first website built for ${lead.name} in ${lead.city}, ${lead.state}.`;
  const icon = buildFaviconDataUri(lead.name, lead.niche, lead.accent_color);
  return {
    title,
    description,
    robots: { index: false, follow: false },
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

export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead) notFound();
  return <BusinessSite site={buildSiteModel(lead)} mode="preview" />;
}
