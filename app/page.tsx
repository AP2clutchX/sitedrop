import { HomeClient } from "@/components/HomeClient";
import { listLeads } from "@/lib/leads";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const leads = await listLeads();
  const demos = leads
    .filter((lead) => lead.source === "seed")
    .slice(0, 12)
    .map((lead) => ({
      slug: lead.slug,
      name: lead.name,
      niche: lead.niche,
      city: lead.city,
      state: lead.state,
      rating: lead.rating,
    }));
  return <HomeClient demos={demos} />;
}
