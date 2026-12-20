import { adminPassword, clientKey, createAdminCookie, passwordsMatch, rateLimit } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limitKey = `login:${clientKey(request)}`;
  if (!rateLimit(limitKey, 12, 15 * 60 * 1000)) {
    return Response.json({ error: "Too many login attempts. Wait a few minutes and try again." }, { status: 429 });
  }
  const expected = adminPassword();
  if (!expected) {
    return Response.json({ error: "Admin password is not configured." }, { status: 503 });
  }
  const body = (await request.json().catch(() => ({}))) as { password?: string };
  const password = String(body.password ?? "");
  if (!passwordsMatch(password, expected)) {
    return Response.json({ error: "Incorrect password." }, { status: 401 });
  }
  return Response.json(
    { ok: true },
    { headers: { "set-cookie": await createAdminCookie(), "cache-control": "no-store" } },
  );
}

export async function GET() {
  return Response.json({ configured: adminPassword() !== "" });
}
