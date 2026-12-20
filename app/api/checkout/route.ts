import { clientKey, rateLimit } from "@/lib/auth";
import { createCheckout } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!rateLimit(`checkout:${clientKey(request)}`, 20, 60 * 60 * 1000)) {
    return Response.json({ error: "Too many checkout attempts. Try again later." }, { status: 429 });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as { slug?: string };
    const slug = typeof body.slug === "string" && body.slug.trim() ? body.slug.trim() : null;
    if (slug && !/^[a-z0-9-]{1,90}$/.test(slug)) {
      return Response.json({ error: "Invalid preview." }, { status: 400 });
    }
    const result = await createCheckout(request, slug);
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout failed.";
    return Response.json({ error: message }, { status: 400 });
  }
}
