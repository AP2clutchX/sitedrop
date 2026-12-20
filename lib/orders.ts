import { randomBytes } from "node:crypto";
import Stripe from "stripe";
import { sql } from "./db";
import { getLeadBySlug, publishLead } from "./leads";
import type { Lead, Order } from "./types";
import { effectivePriceCents, formatPrice } from "./pricing";

const ORDER_COLUMNS = `id, lead_id, slug, business_name, stripe_session_id, amount_cents, status, payment_status, preferred_domain, owner_email, notes, created_at, paid_at, delivered_at`;

export function stripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (!key) return null;
  return new Stripe(key);
}

export function publicOrigin(request: Request): string | null {
  const origin = request.headers.get("origin")?.trim() ?? "";
  if (/^https?:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(origin)) return origin;
  return null;
}

export async function createCheckout(request: Request, slug: string | null): Promise<{ url: string; preview: boolean }> {
  const origin = publicOrigin(request);
  if (!origin) throw new Error("Missing request origin.");
  let lead: Lead | null = null;
  if (slug) {
    lead = await getLeadBySlug(slug);
    if (!lead) throw new Error("That preview was not found.");
  }
  const priceCents = effectivePriceCents(lead?.price_cents);
  const stripe = stripeClient();
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  if (!stripe) {
    if (published) throw new Error("Checkout is not configured.");
    const sessionId = `preview_${randomBytes(16).toString("hex")}`;
    await sql(
      `INSERT INTO orders (lead_id, slug, business_name, stripe_session_id, amount_cents, status, payment_status)
       VALUES ($1,$2,$3,$4,$5,'pending','unpaid')`,
      [lead?.id ?? null, lead?.slug ?? null, lead?.name ?? "SiteDrop website", sessionId, priceCents],
    );
    return { url: `${origin}/claimed?session_id=${encodeURIComponent(sessionId)}`, preview: true };
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${origin}/claimed?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: lead ? `${origin}/preview/${lead.slug}` : `${origin}/`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: priceCents,
          product_data: {
            name: lead ? `${lead.name} website launch` : "SiteDrop website launch",
            description: `Custom mobile website, click-to-call, quote form, and launch. One-time ${formatPrice(priceCents)}.`,
          },
        },
      },
    ],
    metadata: { slug: lead?.slug ?? "" },
  });
  if (!session.id || !session.url) throw new Error("Stripe did not return a checkout URL.");
  await sql(
    `INSERT INTO orders (lead_id, slug, business_name, stripe_session_id, amount_cents, status, payment_status)
     VALUES ($1,$2,$3,$4,$5,'pending','unpaid')
     ON CONFLICT (stripe_session_id) DO NOTHING`,
    [lead?.id ?? null, lead?.slug ?? null, lead?.name ?? "SiteDrop website", session.id, priceCents],
  );
  return { url: session.url, preview: false };
}

export async function getOrderBySession(sessionId: string): Promise<Order | null> {
  const rows = await sql<Order>(`SELECT ${ORDER_COLUMNS} FROM orders WHERE stripe_session_id = $1 LIMIT 1`, [sessionId]);
  return rows[0] ?? null;
}

export async function listPaidOrders(): Promise<Order[]> {
  return sql<Order>(
    `SELECT ${ORDER_COLUMNS} FROM orders WHERE payment_status = 'paid' ORDER BY paid_at DESC NULLS LAST, created_at DESC`,
  );
}

export async function fulfillSession(sessionId: string): Promise<{ order: Order; lead: Lead | null; previewMode: boolean }> {
  if (!/^[a-zA-Z0-9_]+$/.test(sessionId) || sessionId.length > 200) {
    throw new Error("Invalid session.");
  }
  const stripe = stripeClient();
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  let order = await getOrderBySession(sessionId);
  let previewMode = false;

  if (sessionId.startsWith("preview_")) {
    if (stripe || published) throw new Error("This checkout session is not valid.");
    if (!order || !order.stripe_session_id.startsWith("preview_")) {
      throw new Error("Checkout session was not found.");
    }
    previewMode = true;
  } else {
    if (!stripe) throw new Error("Checkout is not configured.");
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") throw new Error("Payment is not complete yet.");
    // Compare against what this checkout was created for (supports negotiated per-lead prices).
    const expectedCents = order?.amount_cents && order.amount_cents > 0 ? order.amount_cents : 4900;
    if ((session.amount_total ?? 0) < expectedCents) throw new Error("Payment amount did not match.");
    const slug = session.metadata?.slug || order?.slug || null;
    const lead = slug ? await getLeadBySlug(slug) : null;
    if (!order) {
      await sql(
        `INSERT INTO orders (lead_id, slug, business_name, stripe_session_id, amount_cents, status, payment_status, paid_at)
         VALUES ($1,$2,$3,$4,$5,'paid','paid',NOW())
         ON CONFLICT (stripe_session_id) DO NOTHING`,
        [lead?.id ?? null, lead?.slug ?? null, lead?.name ?? "SiteDrop website", sessionId, session.amount_total ?? 24900],
      );
      order = await getOrderBySession(sessionId);
    }
  }

  if (!order) throw new Error("Checkout session was not found.");

  await sql(
    `UPDATE orders
     SET status = 'delivered', payment_status = 'paid', paid_at = COALESCE(paid_at, NOW()), delivered_at = COALESCE(delivered_at, NOW())
     WHERE stripe_session_id = $1`,
    [sessionId],
  );

  let lead = order.slug ? await getLeadBySlug(order.slug) : null;
  if (!lead && order.lead_id) {
    const rows = await sql<Lead>(
      `SELECT id, slug, name, niche, city, state, phone, address, rating, review_count, hours, status, tagline, email, accent_color, services, published, source, price_cents, show_sample_gallery, gallery_urls, created_at, updated_at FROM leads WHERE id = $1`,
      [order.lead_id],
    );
    lead = rows[0] ?? null;
  }
  if (lead) {
    await publishLead(lead.slug);
    lead = await getLeadBySlug(lead.slug);
  }
  const fresh = await getOrderBySession(sessionId);
  if (!fresh) throw new Error("Order could not be loaded.");
  return { order: fresh, lead, previewMode };
}

export async function saveClaimDetails(
  sessionId: string,
  details: { preferred_domain: string; owner_email: string; notes: string },
): Promise<Order | null> {
  const domain = details.preferred_domain.trim().slice(0, 120);
  const email = details.owner_email.trim().slice(0, 120);
  const notes = details.notes.trim().slice(0, 1000);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email.");
  const rows = await sql<Order>(
    `UPDATE orders SET preferred_domain = $2, owner_email = $3, notes = $4
     WHERE stripe_session_id = $1 AND payment_status = 'paid'
     RETURNING ${ORDER_COLUMNS}`,
    [sessionId, domain || null, email || null, notes || null],
  );
  return rows[0] ?? null;
}
