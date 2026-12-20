import { notFound } from "next/navigation";
import { BusinessSite } from "@/components/BusinessSite";
import { getLeadBySlug } from "@/lib/leads";
import { buildSiteModel } from "@/lib/site-model";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead?.published) return { title: "Site not found" };
  return {
    title: `${lead.name} · ${lead.city}, ${lead.state}`,
    description: `${lead.name} in ${lead.city}, ${lead.state}. Call ${lead.phone}.`,
  };
}

export default async function LiveSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lead = await getLeadBySlug(slug);
  if (!lead?.published) notFound();
  return <BusinessSite site={buildSiteModel(lead)} mode="live" />;
}
