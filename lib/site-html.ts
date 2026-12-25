import { escapeHtml, mapsEmbedSrc, mapsLink, smsHref, telHref } from "./format";
import { defaultAccent, type SiteModel } from "./site-model";

function readableInk(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#07090d";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.42 ? "#07090d" : "#ffffff";
}

function monogram(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "•";
}

/** Static download version of the business site, styled to match the v2 live design. */
export function renderSiteHtml(site: SiteModel, options?: { assetBase?: string }): string {
  const accent = site.accent || defaultAccent(site.niche);
  const accentInk = readableInk(accent);
  const basePath = options?.assetBase ?? "";
  const hero = basePath ? `${basePath}/hero.jpg` : site.hero;
  const gallery = site.customGallery
    ? site.gallery
    : basePath
    ? [`${basePath}/gallery-1.jpg`, `${basePath}/gallery-2.jpg`, `${basePath}/gallery-3.jpg`]
    : site.gallery;
  const galleryPhotos = site.customGallery ? gallery : [hero, ...gallery].slice(0, 4);
  const e = escapeHtml;
  const hasRating = Boolean(site.rating) && Number(site.rating) > 0;
  const reviews = site.reviewCount ?? 0;
  const reviewWord = reviews === 1 ? "review" : "reviews";
  const stars = (rating: string) => {
    const pct = Math.max(0, Math.min(100, (Number(rating) / 5) * 100));
    return `<span class="stars" role="img" aria-label="${e(rating)} out of 5 stars"><span class="stars-base">★★★★★</span><span class="stars-fill" style="width:${pct}%">★★★★★</span></span>`;
  };
  const call = e(telHref(site.phone));
  const text = e(smsHref(site.phone, `Hi ${site.name}, I found your website and would like a quote.`));
  const heroWords = site.headline.trim().split(/\s+/);
  const heroTail = heroWords.length > 2 ? heroWords.pop() : null;
  const heroHead = heroWords.join(" ");

  const marqueeItems = [
    ...(hasRating ? [`★ ${site.rating} ON GOOGLE (${reviews.toLocaleString("en-US")} REVIEWS)`] : []),
    ...site.services.map((s) => s.title.toUpperCase()),
    site.place.toUpperCase(),
    "FREE QUOTES",
  ];
  const marqueeGroup = marqueeItems
    .map((item) => `<span class="m-item"><span class="m-dot"></span>${e(item)}</span>`)
    .join("");

  const services = site.services
    .map(
      (service, i) =>
        `<article class="card${i === 0 ? " card-hero" : ""}"><div class="card-top"><span class="num">${String(i + 1).padStart(2, "0")}</span></div><h3>${e(service.title)}</h3><p>${e(service.detail)}</p><a class="card-link" href="${call}">Request free quote →</a></article>`,
    )
    .join("");
  const faqs = site.faqs
    .map((faq, i) => `<details${i === 0 ? " open" : ""}><summary>${e(faq.q)}</summary><p>${e(faq.a)}</p></details>`)
    .join("");
  const photos = galleryPhotos
    .map(
      (src, index) =>
        `<figure class="g g${index + 1}"><img src="${e(src)}" alt="${e(site.name)} ${site.customGallery ? "work" : "sample"} photo ${index + 1}" loading="lazy" referrerpolicy="no-referrer" />${site.customGallery ? "" : "<figcaption>Sample photo</figcaption>"}</figure>`,
    )
    .join("");
  const gallerySection = !site.showGallery
    ? ""
    : site.customGallery
      ? `<section id="gallery"><div class="wrap"><p class="kicker">Our work</p><h2>A closer look <em>at our work</em></h2><div class="gallery">${photos}</div></div></section>`
      : `<section id="gallery"><div class="wrap"><p class="kicker">Sample photo layout</p><h2>Your own photos <em>go right here</em></h2><p class="note">Sample photos — replace them with your own or hide this gallery anytime in your editor.</p><div class="gallery">${photos}</div></div></section>`;
  const email = site.email ? `<a href="mailto:${e(site.email)}">${e(site.email)}</a>` : "";
  const hours = site.hours.split(/,\s*/).map((h) => e(h.trim())).filter(Boolean).join("<br />");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${e(site.name)} · ${e(site.place)}</title>
  <meta name="description" content="${e(site.name)} in ${e(site.place)}. Call ${e(site.phone)}." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@1,9..144,500..700&family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <style>
    :root { --accent: ${e(accent)}; --accent-ink: ${accentInk}; --bg: #f5f8fc; --ink: #0b0f17; --muted: #525d6d; --line: rgba(11,15,23,.1); --dark: #070b12; }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; font-family: Outfit, ui-sans-serif, system-ui, sans-serif; background: var(--bg); color: var(--ink); -webkit-font-smoothing: antialiased; overflow-x: clip; }
    a { color: inherit; }
    h1, h2, h3 { font-family: Outfit, ui-sans-serif, system-ui, sans-serif; font-weight: 900; margin: 0; }
    h1 em, h2 em { font-family: Fraunces, Georgia, serif; font-style: italic; font-weight: 600; color: var(--accent); }
    .wrap { width: min(1200px, calc(100% - 32px)); margin: 0 auto; }
    .hero { position: relative; min-height: min(90vh, 860px); color: #fff; display: flex; flex-direction: column; justify-content: space-between; background: var(--dark); overflow: hidden; }
    .hero::before { content: ""; position: absolute; inset: 0; background: url("${e(hero)}") center/cover; filter: saturate(1.18) contrast(1.06) brightness(1.04); }
    .hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, rgba(5,9,16,.82), rgba(5,9,16,.44) 45%, rgba(5,9,16,.1)), linear-gradient(180deg, rgba(5,9,16,.55), rgba(5,9,16,.06) 28%, rgba(5,9,16,.9)); }
    .brand { position: relative; z-index: 2; padding: 20px 0 8px; }
    .brand .wrap { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .brand-name { display: flex; align-items: center; gap: 12px; font-weight: 800; font-size: 17px; text-decoration: none; min-width: 0; }
    .mark { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 13px; background: var(--accent); color: var(--accent-ink); font-weight: 900; font-size: 15px; }
    .hero-body { position: relative; z-index: 2; padding: 40px 0 56px; margin-top: auto; }
    .badges { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }
    .pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; background: rgba(255,255,255,.14); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,.28); font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #fff; text-decoration: none; }
    .hero h1 { font-size: clamp(38px, 7.2vw, 92px); line-height: .96; letter-spacing: -.045em; max-width: 14ch; }
    .hero .lead { max-width: 580px; font-size: clamp(16px, 1.8vw, 20px); line-height: 1.55; color: rgba(255,255,255,.88); margin: 16px 0 0; }
    .stars { position: relative; display: inline-block; letter-spacing: 2px; line-height: 1; font-size: 15px; }
    .stars-base { color: rgba(255,255,255,.24); }
    .stars-fill { position: absolute; left: 0; top: 0; overflow: hidden; white-space: nowrap; color: #ffb800; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 54px; padding: 0 26px; border-radius: 999px; background: var(--accent); color: var(--accent-ink); text-decoration: none; font-weight: 800; font-size: 15.5px; }
    .btn.light { background: rgba(255,255,255,.14); color: #fff; border: 1px solid rgba(255,255,255,.32); }
    .marquee { background: var(--accent); color: var(--accent-ink); padding: 12px 0; overflow: hidden; }
    .m-track { display: flex; width: max-content; animation: m 28s linear infinite; }
    .m-group { display: flex; gap: 26px; padding-right: 26px; }
    .m-item { display: inline-flex; align-items: center; gap: 26px; font-size: 12.5px; font-weight: 800; letter-spacing: .12em; white-space: nowrap; }
    .m-dot { width: 6px; height: 6px; border-radius: 999px; background: currentColor; opacity: .5; }
    @keyframes m { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    section { padding: clamp(56px, 7vw, 104px) 0; }
    .kicker { text-transform: uppercase; letter-spacing: .16em; font-size: 12px; font-weight: 800; color: var(--muted); margin: 0 0 12px; }
    h2 { font-size: clamp(32px, 4.4vw, 54px); line-height: 1.02; letter-spacing: -.04em; margin-bottom: 24px; }
    .note { color: var(--muted); margin: -12px 0 24px; max-width: 620px; }
    .facts { padding: 26px 0 0; }
    .facts-card { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .facts-card div { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 20px 22px; display: grid; gap: 4px; }
    .facts-card strong { font-weight: 800; font-size: 19px; }
    .facts-card span { color: var(--muted); font-size: 14px; }
    .facts-card .stars-base { color: rgba(11,15,23,.14); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
    .card { background: #fff; border: 1px solid var(--line); border-top: 4px solid var(--accent); border-radius: 24px; padding: 26px 24px; }
    .card .num { font-family: Fraunces, Georgia, serif; font-style: italic; font-size: 20px; color: rgba(11,15,23,.25); }
    .card h3 { font-size: 22px; margin: 12px 0 8px; }
    .card p { color: var(--muted); line-height: 1.6; margin: 0; }
    .card-link { display: inline-block; margin-top: 16px; font-weight: 750; text-decoration: none; font-size: 14.5px; }
    .reviews { background: var(--dark); color: #f6f8fc; }
    .reviews-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 40px; align-items: center; }
    .reviews p { color: rgba(246,248,252,.72); font-size: 17.5px; line-height: 1.65; }
    .rating-card { justify-self: center; width: min(100%, 380px); text-align: center; padding: 34px 28px; border-radius: 30px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.16); }
    .rating-big { font-size: 108px; font-weight: 900; line-height: 1; letter-spacing: -.05em; margin: 8px 0; }
    .rating-card .stars { font-size: 26px; }
    .gallery { display: grid; grid-template-columns: repeat(12, 1fr); grid-auto-rows: 140px; gap: 14px; }
    .g { position: relative; margin: 0; overflow: hidden; border-radius: 24px; }
    .g img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .g1 { grid-column: span 7; grid-row: span 4; } .g2, .g3 { grid-column: span 5; grid-row: span 2; } .g4 { display: none; }
    .g figcaption { position: absolute; left: 12px; bottom: 12px; padding: 5px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: rgba(7,11,18,.68); }
    .area-card { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); background: var(--dark); color: #f6f8fc; border-radius: 30px; overflow: hidden; }
    .area-info { padding: clamp(28px, 4.5vw, 52px); }
    .area-info ul { list-style: none; padding: 0; margin: 22px 0 28px; }
    .area-info li { padding: 12px 0; border-top: 1px solid rgba(255,255,255,.1); }
    .area-info small { display: block; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: rgba(255,255,255,.55); }
    .area-card iframe { width: 100%; min-height: 420px; height: 100%; border: 0; display: block; }
    details { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 0 22px; margin-bottom: 10px; }
    summary { cursor: pointer; font-weight: 800; font-size: 18px; padding: 18px 0; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    details p { color: var(--muted); margin: 0 0 18px; line-height: 1.65; }
    footer { background: var(--dark); color: rgba(246,248,252,.72); padding: 64px 0 100px; }
    .foot-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 28px; padding-top: 32px; }
    .foot-grid strong { display: block; color: #fff; font-size: 20px; margin-bottom: 8px; }
    .foot-grid a, .foot-grid span { display: block; padding: 3px 0; text-decoration: none; font-size: 14.5px; }
    .callbar { display: none; position: fixed; left: 12px; right: 12px; bottom: 12px; z-index: 40; padding: 6px; border-radius: 999px; background: rgba(7,11,18,.9); gap: 6px; }
    .callbar a { flex: 1; text-align: center; padding: 12px; border-radius: 999px; text-decoration: none; font-weight: 800; font-size: 14px; background: rgba(255,255,255,.12); color: #fff; }
    .callbar a:first-child { background: var(--accent); color: var(--accent-ink); }
    @media (max-width: 720px) {
      .brand .btn { display: none; }
      .actions { flex-direction: column; }
      .actions .btn { width: 100%; }
      .gallery { grid-auto-rows: 110px; }
      .g1 { grid-column: span 12; grid-row: span 3; }
      .g2, .g3 { grid-column: span 6; grid-row: span 2; }
      .callbar { display: flex; }
    }
    @media (prefers-reduced-motion: reduce) { .m-track { animation: none; flex-wrap: wrap; } }
  </style>
</head>
<body>
  <section class="hero" id="top">
    <div class="brand"><div class="wrap"><a class="brand-name" href="#top"><span class="mark">${e(monogram(site.name))}</span><span>${e(site.name)}</span></a><a class="btn" href="${call}">Call ${e(site.phone)}</a></div></div>
    <div class="hero-body"><div class="wrap">
      <div class="badges">
        <span class="pill">${e(site.kicker)} · ${e(site.place)}</span>
        ${hasRating ? `<a class="pill" href="#reviews">${stars(site.rating!)} <strong>${e(site.rating!)}</strong> · ${reviews.toLocaleString("en-US")} Google ${reviewWord}</a>` : ""}
      </div>
      <h1>${e(heroHead)}${heroTail ? ` <em>${e(heroTail)}</em>` : ""}</h1>
      <p class="lead">${e(site.tagline)}</p>
      <div class="actions"><a class="btn" href="${call}">Call ${e(site.phone)}</a><a class="btn light" href="${text}">Text for a free quote →</a></div>
    </div></div>
  </section>
  <div class="marquee"><div class="m-track"><div class="m-group">${marqueeGroup}</div><div class="m-group" aria-hidden="true">${marqueeGroup}</div></div></div>
  <section class="facts"><div class="wrap"><div class="facts-card">
    <div><strong>${hasRating ? `${e(site.rating!)} on Google` : e(site.city)}</strong><span>${hasRating ? `${reviews.toLocaleString("en-US")} customer ${reviewWord}` : "Local service area"}</span></div>
    <div><strong>${e(site.place)}</strong><span>Local service &amp; nearby areas</span></div>
    <div><strong>Hours</strong><span>${e(site.hours)}</span></div>
    <div><strong><a href="${call}">${e(site.phone)}</a></strong><span>Call or text for a free quote</span></div>
  </div></div></section>
  <section id="services"><div class="wrap"><p class="kicker">Services</p><h2>What ${e(site.name)} <em>does best</em></h2><div class="grid">${services}</div></div></section>
  <section class="reviews" id="reviews"><div class="wrap reviews-grid">
    <div><p class="kicker" style="color:rgba(255,255,255,.65)">Reviews</p><h2>${hasRating ? `Rated <em>${e(site.rating!)} stars</em> on Google` : `Local service in <em>${e(site.city)}</em>`}</h2><p>${hasRating ? `${e(site.name)} holds a ${e(site.rating!)}-star rating across ${reviews.toLocaleString("en-US")} Google ${reviewWord}.` : "Easy to reach, easy to book, and focused on doing the job right."}</p><div class="actions"><a class="btn" href="${call}">Call ${e(site.phone)}</a><a class="btn light" href="${e(mapsLink(site.name + " " + site.address))}" target="_blank" rel="noreferrer">See on Google Maps →</a></div></div>
    ${hasRating ? `<div class="rating-card"><div class="rating-big">${e(site.rating!)}</div>${stars(site.rating!)}<p>Based on <strong>${reviews.toLocaleString("en-US")}</strong> Google ${reviewWord}</p></div>` : ""}
  </div></section>
  ${gallerySection}
  <section id="area"><div class="wrap"><div class="area-card">
    <div class="area-info"><p class="kicker" style="color:rgba(255,255,255,.65)">Service area</p><h2>Proudly serving <em>${e(site.city)}</em></h2><ul><li><small>Location</small>${e(site.address)}</li><li><small>Hours</small>${hours}</li><li><small>Phone</small><a href="${call}">${e(site.phone)}</a></li>${email ? `<li><small>Email</small>${email}</li>` : ""}</ul><a class="btn" href="${e(mapsLink(site.address))}" target="_blank" rel="noreferrer">Get directions →</a></div>
    <iframe title="Map of ${e(site.name)}" src="${e(mapsEmbedSrc(site.address))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
  </div></div></section>
  <section id="faq"><div class="wrap"><p class="kicker">FAQ</p><h2>Questions <em>customers ask</em></h2>${faqs}</div></section>
  <footer><div class="wrap"><h2>Get your free quote <em>today</em></h2><div class="actions"><a class="btn" href="${call}">Call ${e(site.phone)}</a><a class="btn light" href="${text}">Text us</a></div><div class="foot-grid"><div><strong>${e(site.name)}</strong><span>${e(site.nicheLabel)} in ${e(site.place)}</span></div><div><a href="${call}">${e(site.phone)}</a>${email}<a href="${e(mapsLink(site.address))}" target="_blank" rel="noreferrer">${e(site.address)}</a></div><div><span>${hours}</span></div></div></div></footer>
  <div class="callbar"><a href="${call}">Call</a><a href="${text}">Text</a></div>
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
