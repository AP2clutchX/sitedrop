import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ClaimedClient } from "@/components/ClaimedClient";
import { createEditLinkToken, readClaimToken } from "@/lib/claim";
import { getLeadBySlug } from "@/lib/leads";
import { getOrderBySession } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default async function ClaimedPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; error?: string }>;
}) {
  const { session_id: sessionId, error } = await searchParams;
  if (sessionId) {
    redirect(`/api/claimed/activate?session_id=${encodeURIComponent(sessionId)}`);
  }
  if (error) {
    return (
      <div className="sd-wrap sd-section">
        <h1 className="claim-title">We could not confirm this checkout</h1>
        <p className="sd-lead">{error}</p>
        <Link className="sd-btn" href="/">Back to SiteDrop</Link>
      </div>
    );
  }

  const jar = await cookies();
  const claimCookie = jar.get("sitedrop_claim")?.value;
  const claim = await readClaimToken(claimCookie ? `sitedrop_claim=${encodeURIComponent(claimCookie)}` : null);
  if (!claim) {
    return (
      <div className="sd-wrap sd-section">
        <h1 className="claim-title">Checkout session missing</h1>
        <p className="sd-lead">Finish checkout from a preview or the pricing button so payment can be verified.</p>
        <Link className="sd-btn" href="/">Back to SiteDrop</Link>
      </div>
    );
  }

  const order = await getOrderBySession(claim.sessionId);
  if (!order || order.payment_status !== "paid") {
    return (
      <div className="sd-wrap sd-section">
        <h1 className="claim-title">We could not confirm this checkout</h1>
        <p className="sd-lead">Payment has not been verified for this browser session.</p>
        <Link className="sd-btn" href="/">Back to SiteDrop</Link>
      </div>
    );
  }

  const lead = order.slug ? await getLeadBySlug(order.slug) : null;
  const editToken = await createEditLinkToken(claim.sessionId, lead?.slug ?? order.slug ?? "");
  return (
    <ClaimedClient
      previewMode={order.stripe_session_id.startsWith("preview_")}
      editToken={editToken}
      lead={
        lead
          ? {
              slug: lead.slug,
              name: lead.name,
              tagline: lead.tagline,
              phone: lead.phone,
              email: lead.email,
              address: lead.address,
              hours: lead.hours,
              services: lead.services,
              accent_color: lead.accent_color,
              niche: lead.niche,
            }
          : null
      }
    />
  );
}
