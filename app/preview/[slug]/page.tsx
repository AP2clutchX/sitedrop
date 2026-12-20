import { notFound } from "next/navigation";
import { BusinessSite } from "@/components/BusinessSite";
import { getLeadBySlug } from "@/lib/leads";
import { buildSiteModel } from "@/lib/site-model";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead) return { title: "Preview not found", robots: { index: false, follow: false } };
  return {
    title: `${lead.name} preview · SiteDrop`,
    description: `Custom website preview for ${lead.name} in ${lead.city}, ${lead.state}.`,
    robots: { index: false, follow: false },
  };
}

export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead) notFound();
  return <BusinessSite site={buildSiteModel(lead)} mode="preview" />;
}
