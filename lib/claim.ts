import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "./db";

const COOKIE = "sitedrop_claim";
const MAX_AGE_SEC = 60 * 60 * 24 * 14;
const EDIT_LINK_SEC = 60 * 60 * 24 * 365;

async function claimSecret(): Promise<string> {
  const rows = await sql<{ value: string }>("SELECT value FROM app_settings WHERE key = $1", ["claim_signing_secret"]);
  if (rows[0]?.value) return rows[0].value;
  const value = randomBytes(32).toString("hex");
  await sql(
    "INSERT INTO app_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING",
    ["claim_signing_secret", value],
  );
  const again = await sql<{ value: string }>("SELECT value FROM app_settings WHERE key = $1", ["claim_signing_secret"]);
  return again[0]?.value ?? value;
}

function sign(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export async function createClaimToken(sessionId: string, slug: string, maxAgeSec = MAX_AGE_SEC): Promise<string> {
  const secret = await claimSecret();
  const exp = Math.floor(Date.now() / 1000) + maxAgeSec;
  const payload = `claim.${sessionId}.${slug || "-"}.${exp}`;
  return `${payload}.${sign(secret, payload)}`;
}

export async function createClaimCookie(sessionId: string, slug: string): Promise<string> {
  const token = await createClaimToken(sessionId, slug);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE_SEC}${secure}`;
}

export async function createEditLinkToken(sessionId: string, slug: string): Promise<string> {
  return createClaimToken(sessionId, slug, EDIT_LINK_SEC);
}

export async function readClaimValue(token: string): Promise<{ sessionId: string; slug: string } | null> {
  const parts = token.split(".");
  if (parts.length !== 5 || parts[0] !== "claim") return null;
  const [, sessionId, slug, expRaw, sig] = parts;
  const exp = Number(expRaw);
  if (!sessionId || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return null;
  const secret = await claimSecret();
  const payload = `claim.${sessionId}.${slug}.${expRaw}`;
  const expected = sign(secret, payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return { sessionId, slug: slug === "-" ? "" : slug };
}

export async function readClaimToken(cookieHeader: string | null): Promise<{ sessionId: string; slug: string } | null> {
  const match = (cookieHeader ?? "").match(/(?:^|;\s*)sitedrop_claim=([^;]+)/);
  if (!match) return null;
  return readClaimValue(decodeURIComponent(match[1]));
}

export async function requireClaim(request: Request): Promise<{ sessionId: string; slug: string }> {
  const claim = await readClaimToken(request.headers.get("cookie"));
  if (!claim) throw new Error("A verified checkout session is required.");
  return claim;
}
