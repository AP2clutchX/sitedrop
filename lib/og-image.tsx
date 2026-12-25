import { ImageResponse } from "next/og";
import { defaultAccent, type SiteModel } from "./site-model";

const NICHE_BG: Record<string, [string, string]> = {
  "pressure-washing": ["#031322", "#092d4a"],
  "auto-detailing": ["#050b12", "#0d2230"],
  barbershop: ["#0c0907", "#231a11"],
  landscaping: ["#05190d", "#0e381d"],
  handyman: ["#101218", "#241d15"],
  "mobile-mechanic": ["#090c12", "#1c202a"],
  general: ["#0c0e13", "#1e1b18"],
};

function monogram(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "S";
}

function readableInk(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#07090d";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.28 ? "#07090d" : "#ffffff";
}

export function buildFaviconDataUri(name: string, niche: string, customAccent?: string | null): string {
  const accent = customAccent || defaultAccent(niche);
  const ink = readableInk(accent);
  const mono = monogram(name).replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${accent}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="28" fill="${ink}">${mono}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function renderSiteOgImage(site: SiteModel, mode: "preview" | "live") {
  const accent = site.accent || defaultAccent(site.niche);
  const accentInk = readableInk(accent);
  const [bg1, bg2] = NICHE_BG[site.niche] ?? NICHE_BG.general;
  const hasRating = Boolean(site.rating) && Number(site.rating) > 0;
  const reviews = site.reviewCount ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: `linear-gradient(135deg, ${bg1} 0%, ${bg2} 100%)`,
          color: "#f8fafc",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-120px",
            top: "-120px",
            width: "520px",
            height: "520px",
            borderRadius: "520px",
            background: accent,
            opacity: 0.16,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "18px",
                background: accent,
                color: accentInk,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 900,
              }}
            >
              {monogram(site.name)}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "16px", letterSpacing: "0.14em", textTransform: "uppercase", color: accent, fontWeight: 700 }}>
                {site.nicheLabel} · {site.place}
              </span>
              <span style={{ fontSize: "22px", color: "rgba(248,250,252,0.78)", marginTop: "4px" }}>
                {mode === "preview" ? "Custom website preview ready to view" : site.phone}
              </span>
            </div>
          </div>
          {hasRating ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px 22px",
                borderRadius: "999px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.18)",
                fontSize: "22px",
                fontWeight: 700,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <svg key={i} width="20" height="20" viewBox="0 0 24 24" fill="#fbbf24">
                    <path d="M12 2.6l2.86 5.98 6.54.86-4.8 4.55 1.2 6.5L12 17.35l-5.8 3.14 1.2-6.5-4.8-4.55 6.54-.86L12 2.6Z" />
                  </svg>
                ))}
              </div>
              <span>{site.rating}</span>
              <span style={{ opacity: 0.65, fontWeight: 500 }}>({reviews.toLocaleString("en-US")})</span>
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: site.name.length > 26 ? "64px" : "76px",
              fontWeight: 900,
              lineHeight: 1.03,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            {site.name}
          </div>
          <div style={{ fontSize: "28px", color: "rgba(248,250,252,0.8)", lineHeight: 1.35 }}>
            {site.headline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "22px", color: "rgba(248,250,252,0.85)" }}>
            <span>{site.phone}</span>
            <span style={{ opacity: 0.4 }}>·</span>
            <span>{site.place}</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 26px",
              borderRadius: "999px",
              background: accent,
              color: accentInk,
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            {mode === "preview" ? "Tap to explore preview →" : `${site.cta} →`}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
