import { createClaimCookie, readClaimValue } from "@/lib/claim";
import { getOrderBySession } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const claim = await readClaimValue(token);
  if (!claim) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/claimed?error=" + encodeURIComponent("This private edit link is invalid or expired."),
        "Cache-Control": "no-store",
      },
    });
  }
  const order = await getOrderBySession(claim.sessionId);
  if (!order || order.payment_status !== "paid") {
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/claimed?error=" + encodeURIComponent("Payment has not been verified for this edit link."),
        "Cache-Control": "no-store",
      },
    });
  }
  const cookie = await createClaimCookie(claim.sessionId, order.slug ?? claim.slug);
  return new Response(null, {
    status: 302,
    headers: {
      Location: "/claimed",
      "Set-Cookie": cookie,
      "Cache-Control": "no-store",
    },
  });
}
