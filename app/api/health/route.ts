import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const leads = await sql<{ count: string }>("SELECT COUNT(*)::text AS count FROM leads");
  const published = await sql<{ count: string }>("SELECT COUNT(*)::text AS count FROM leads WHERE published = TRUE");
  return Response.json({
    ok: true,
    leads: Number(leads[0]?.count ?? 0),
    published: Number(published[0]?.count ?? 0),
  });
}
