import { readFile } from "node:fs/promises";
import path from "node:path";
import { createEditLinkToken, requireClaim } from "@/lib/claim";
import { startHereGuide } from "@/lib/launch-guide";
import { getLeadBySlug } from "@/lib/leads";
import { getOrderBySession } from "@/lib/orders";
import { nichePhotoKey } from "@/lib/photos";
import { editUrlFor, liveSiteUrlFor, publicBaseUrl } from "@/lib/public-url";
import { domainReadme, renderSiteHtml } from "@/lib/site-html";
import { buildSiteModel } from "@/lib/site-model";
import { zipStore } from "@/lib/zip";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const claim = await requireClaim(request);
    const order = await getOrderBySession(claim.sessionId);
    if (!order || order.payment_status !== "paid" || !order.slug) {
      return Response.json({ error: "Publish the business details before downloading the site." }, { status: 401 });
    }
    const lead = await getLeadBySlug(order.slug);
    if (!lead) return Response.json({ error: "Site not found." }, { status: 404 });
    const site = buildSiteModel(lead);
    const key = nichePhotoKey(lead.niche);
    const photoNames = ["hero.jpg", "gallery-1.jpg", "gallery-2.jpg", "gallery-3.jpg"];
    const photos = await Promise.all(
      photoNames.map(async (name) => ({
        name: `photos/${name}`,
        content: await readFile(path.join(process.cwd(), "public", "niche-photos", key, name)),
      })),
    );
    const origin = publicBaseUrl(request);
    const editToken = await createEditLinkToken(claim.sessionId, lead.slug);
    const zip = zipStore([
      { name: "index.html", content: renderSiteHtml(site, { assetBase: "photos" }) },
      {
        name: "START-HERE.txt",
        content: startHereGuide({
          businessName: site.name,
          liveUrl: liveSiteUrlFor(origin, lead.slug),
          editUrl: editUrlFor(origin, editToken),
        }),
      },
      { name: "README-CONNECT-DOMAIN.txt", content: domainReadme(site) },
      ...photos,
    ]);
    return new Response(new Uint8Array(zip), {
      headers: {
        "content-type": "application/zip",
        "content-disposition": `attachment; filename="${site.slug}-website.zip"`,
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Export failed.";
    const status = message.includes("verified checkout") ? 401 : 400;
    return Response.json({ error: message }, { status });
  }
}
