import { createClaimCookie } from "@/lib/claim";
import { fulfillSession } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id") ?? "";
  try {
    const result = await fulfillSession(sessionId);
    const cookie = await createClaimCookie(sessionId, result.lead?.slug ?? "");
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/claimed",
        "Set-Cookie": cookie,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Payment could not be verified.";
    return new Response(null, {
      status: 302,
      headers: {
        Location: `/claimed?error=${encodeURIComponent(message)}`,
        "Cache-Control": "no-store",
      },
    });
  }
}
