import { escapeHtml, mapsEmbedSrc, mapsLink, telHref } from "./format";
import { defaultAccent, type SiteModel } from "./site-model";

export function renderSiteHtml(site: SiteModel, options?: { assetBase?: string }): string {
  const accent = site.accent || defaultAccent(site.niche);
  const base = options?.assetBase ?? "";
  const hero = base ? `${base}/hero.jpg` : site.hero;
  const gallery = site.customGallery
    ? site.gallery
    : base
    ? [`${base}/gallery-1.jpg`, `${base}/gallery-2.jpg`, `${base}/gallery-3.jpg`]
    : site.gallery;
  const ratingLine = site.rating
    ? `${escapeHtml(site.rating)}★ · ${site.reviewCount ?? 0} Google Reviews`
    : `Serving ${escapeHtml(site.place)}`;
  const services = site.services
    .map(
      (service) => `<article class="card"><p class="price">${escapeHtml(service.price)}</p><h3>${escapeHtml(service.title)}</h3><p>${escapeHtml(service.detail)}</p></article>`,
    )
    .join("");
  const tiers = site.tiers
    .map(
      (tier) => `<article class="card"><p class="price">${escapeHtml(tier.name)}</p><h3>${escapeHtml(tier.price)}</h3><p>${escapeHtml(tier.blurb)}</p><ul>${tier.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></article>`,
    )
    .join("");
  const faqs = site.faqs
    .map((faq) => `<details><summary>${escapeHtml(faq.q)}</summary><p>${escapeHtml(faq.a)}</p></details>`)
    .join("");
  const photos = gallery
    .map((src, index) => `<img src="${escapeHtml(src)}" alt="${escapeHtml(site.name)} work photo ${index + 1}" />`)
    .join("");
  const gallerySection = !site.showGallery
    ? ""
    : site.customGallery
      ? `<section><p class="kicker">Our work</p><h2>A closer look at our work</h2><div class="gallery">${photos}</div></section>`
      : `<section><p class="kicker">Sample photo layout</p><h2>Your own photos go right here</h2><p>Sample photos — replace them with your own or hide this gallery anytime in your editor.</p><div class="gallery">${photos}</div></section>`;

  const email = site.email ? `<a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>` : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(site.name)} · ${escapeHtml(site.place)}</title>
  <meta name="description" content="${escapeHtml(site.name)} in ${escapeHtml(site.place)}. Call ${escapeHtml(site.phone)}." />
  <style>
    :root { --accent: ${escapeHtml(accent)}; --bg: #f6f3ee; --ink: #1b1814; --muted: #5e584f; --card: #fffdf9; --line: #e4ddd2; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Georgia, "Times New Roman", serif; background: var(--bg); color: var(--ink); }
    a { color: inherit; }
    img { width: 100%; height: 240px; object-fit: cover; border-radius: 22px; display: block; }
    .wrap { width: min(1080px, calc(100% - 32px)); margin: 0 auto; }
    .hero { min-height: 78vh; background: linear-gradient(180deg, rgba(8,8,8,.28), rgba(8,8,8,.78)), url("${escapeHtml(hero)}") center/cover; color: white; display: flex; align-items: flex-end; }
    .hero .wrap { padding: 28px 0 48px; }
    .hero h1 { font-size: clamp(42px, 7vw, 76px); line-height: .94; letter-spacing: -.04em; margin: 0 0 14px; max-width: 12ch; }
    .hero p, .badge, .btn, .kicker, li, summary, .trust span { font-family: ui-sans-serif, system-ui, sans-serif; }
    .kicker { text-transform: uppercase; letter-spacing: .14em; font-size: 12px; opacity: .86; }
    .badge { display: inline-flex; margin: 8px 0 18px; padding: 8px 12px; border-radius: 999px; background: rgba(255,255,255,.14); }
    .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 18px; border-radius: 999px; background: var(--accent); color: #14110e; text-decoration: none; margin-right: 8px; }
    .btn.light { background: transparent; color: white; border: 1px solid rgba(255,255,255,.5); }
    h2 { font-size: clamp(28px, 4vw, 42px); letter-spacing: -.03em; }
    .grid, .gallery, .trust { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .card, .trust article { background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: 18px; }
    .price { color: var(--muted); font-size: 13px; margin: 0; font-family: ui-sans-serif, system-ui, sans-serif; }
    section { padding: 28px 0; }
    details { border-top: 1px solid var(--line); padding: 14px 0; }
    iframe { width: 100%; min-height: 280px; border: 0; border-radius: 22px; }
    footer { padding: 28px 0 80px; color: var(--muted); }
  </style>
</head>
<body>
  <section class="hero">
    <div class="wrap">
      <p class="kicker">${escapeHtml(site.kicker)} · ${escapeHtml(site.place)}</p>
      <h1>${escapeHtml(site.headline)}</h1>
      <p>${escapeHtml(site.tagline)}</p>
      <div class="badge">${ratingLine}</div>
      <div>
        <a class="btn" href="${escapeHtml(telHref(site.phone))}">Call Now</a>
        <a class="btn light" href="#quote">Get a Free Quote</a>
      </div>
    </div>
  </section>
  <main class="wrap">
    ${gallerySection}
    <section class="trust">
      <article><strong>Top-Rated in ${escapeHtml(site.city)}</strong><span>${site.rating ? `${escapeHtml(site.rating)} stars from local customers` : "Trusted local service"}</span></article>
      <article><strong>Fast Free Estimates</strong><span>Clear pricing before the work starts</span></article>
      <article><strong>Direct Owner Communication</strong><span>Call ${escapeHtml(site.phone)}</span></article>
      <article><strong>Local &amp; Reliable</strong><span>${escapeHtml(site.hours)}</span></article>
    </section>
    <section>
      <p class="kicker">Services</p>
      <h2>What ${escapeHtml(site.name)} handles</h2>
      <div class="grid">${services}</div>
    </section>
    <section>
      <p class="kicker">Packages</p>
      <h2>Straightforward starting prices</h2>
      <div class="grid">${tiers}</div>
    </section>
    <section id="quote">
      <p class="kicker">Request a free quote</p>
      <h2>Call ${escapeHtml(site.name)}</h2>
      <p><a class="btn" href="${escapeHtml(telHref(site.phone))}">Call ${escapeHtml(site.phone)}</a></p>
      <p>${escapeHtml(site.address)}<br />${escapeHtml(site.hours)}${email ? `<br />${email}` : ""}</p>
    </section>
    <section>
      <p class="kicker">FAQ</p>
      <h2>Questions customers ask</h2>
      ${faqs}
    </section>
    <section>
      <p class="kicker">Find us</p>
      <h2>${escapeHtml(site.place)}</h2>
      <iframe title="Map of ${escapeHtml(site.name)}" src="${escapeHtml(mapsEmbedSrc(site.address))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      <p><a href="${escapeHtml(mapsLink(site.address))}">Open directions</a></p>
    </section>
  </main>
  <footer class="wrap">${escapeHtml(site.name)} · ${escapeHtml(site.place)} · <a href="${escapeHtml(telHref(site.phone))}">${escapeHtml(site.phone)}</a></footer>
</body>
</html>`;
}

export function domainReadme(site: SiteModel): string {
  return `Connect ${site.name} to your own domain
================================================

This folder is a complete static website. It does not need a server, database, or monthly SiteDrop fee.

Files
- START-HERE.txt  plain-English next steps, your live link, and your private edit link
- index.html  the full website
- photos/     hero and gallery images used by the page
- README-CONNECT-DOMAIN.txt  these instructions

Put it online in about a minute
1. Unzip this download.
2. Open one of these hosts and create a free site:
   - Netlify Drop: https://app.netlify.com/drop
   - Cloudflare Pages: https://pages.cloudflare.com
   - Vercel: https://vercel.com/new
3. Drag the unzipped folder onto the host. Keep the photos folder next to index.html.
4. In the host's domain settings, add your .com domain.
5. At your domain registrar, point the domain to the host using the DNS records they show you.

Phone links on the page already call ${site.phone}.
`;
}
