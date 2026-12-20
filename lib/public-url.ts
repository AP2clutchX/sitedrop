function cleanOrigin(value: string): string | null {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(trimmed)) return null;
  return trimmed;
}

export function configuredPublicBaseUrl(): string | null {
  return cleanOrigin(process.env.PUBLIC_BASE_URL ?? "");
}

export function publicBaseUrl(request: Request): string {
  const configured = configuredPublicBaseUrl();
  if (configured) return configured;

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ?? "";
  const host = forwardedHost || request.headers.get("host")?.trim() || "";
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? "";
  if (host && /^[a-zA-Z0-9.-]+(?::\d+)?$/.test(host)) {
    const proto = forwardedProto === "http" || forwardedProto === "https"
      ? forwardedProto
      : host.startsWith("127.0.0.1") || host.startsWith("localhost")
        ? "http"
        : "https";
    const origin = cleanOrigin(`${proto}://${host}`);
    if (origin) return origin;
  }

  return new URL(request.url).origin;
}

export function previewUrlFor(origin: string, slug: string): string {
  return `${origin.replace(/\/+$/, "")}/preview/${slug}`;
}

export function liveSiteUrlFor(origin: string, slug: string): string {
  return `${origin.replace(/\/+$/, "")}/site/${slug}`;
}

export function editUrlFor(origin: string, token: string): string {
  return `${origin.replace(/\/+$/, "")}/api/claimed/edit?token=${encodeURIComponent(token)}`;
}
