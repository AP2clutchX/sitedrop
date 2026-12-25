import { escapeHtml, mapsEmbedSrc, mapsLink, smsHref, telHref } from "./format";
import { defaultAccent, type SiteModel } from "./site-model";

function readableInk(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#0b0d10";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.42 ? "#0b0d10" : "#ffffff";
}

function monogram(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "•";
}

/** Static download version of the business site, styled to match the live design. */
export function renderSiteHtml(site: SiteModel, options?: { assetBase?: string }): string {
  const accent = site.accent || defaultAccent(site.niche);
  const accentInk = readableInk(accent);
  const base = options?.assetBase ?? "";
  const hero = base ? `${base}/hero.jpg` : site.hero;
  const gallery = site.customGallery
    ? site.gallery
    : base
    ? [`${base}/gallery-1.jpg`, `${base}/gallery-2.jpg`, `${base}/gallery-3.jpg`]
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

  const services = site.services
    .map(
      (service, i) =>
        `<article class="card"><div class="card-top"><span class="num">${String(i + 1).padStart(2, "0")}</span></div><h3>${e(service.title)}</h3><p>${e(service.detail)}</p><a class="card-link" href="${call}">Call for a quote →</a></article>`,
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
      ? `<section id="gallery"><div class="wrap"><p class="kicker">Our work</p><h2>A closer look at our work</h2><div class="gallery">${photos}</div></div></section>`
      : `<section id="gallery"><div class="wrap"><p class="kicker">Sample photo layout</p><h2>Your own photos go right here</h2><p class="note">Sample photos — replace them with your own or hide this gallery anytime in your editor.</p><div class="gallery">${photos}</div></div></section>`;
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
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root { --accent: ${e(accent)}; --accent-ink: ${accentInk}; --bg: #f6f4ef; --ink: #111418; --muted: #646b74; --line: rgba(17,20,24,.1); --dark: #0c0f13; }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; font-family: Outfit, ui-sans-serif, system-ui, sans-serif; background: var(--bg); color: var(--ink); -webkit-font-smoothing: antialiased; }
    a { color: inherit; }
    h1, h2, h3 { font-family: Fraunces, Georgia, serif; font-weight: 500; margin: 0; }
    .wrap { width: min(1200px, calc(100% - 40px)); margin: 0 auto; }
    .hero { position: relative; min-height: min(88vh, 860px); color: #fff; display: flex; align-items: flex-end; background: var(--dark); overflow: hidden; }
    .hero::before { content: ""; position: absolute; inset: 0; background: url("${e(hero)}") center/cover; }
    .hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(6,8,11,.88), rgba(6,8,11,.55) 45%, rgba(6,8,11,.18)), linear-gradient(180deg, rgba(6,8,11,.65), rgba(6,8,11,.1) 30%, var(--dark)); }
    .hero .wrap { position: relative; z-index: 1; padding: 120px 0 130px; }
    .brand { position: absolute; z-index: 2; top: 22px; left: 0; right: 0; }
    .brand .wrap { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0; }
    .brand-name { display: flex; align-items: center; gap: 12px; font-family: Fraunces, Georgia, serif; font-size: 20px; text-decoration: none; }
    .brand-name .mark { flex: none; }
    .mark { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; background: var(--accent); color: var(--accent-ink); font-size: 18px; }
    .kicker { text-transform: uppercase; letter-spacing: .18em; font-size: 12px; font-weight: 600; opacity: .85; margin: 0 0 18px; }
    .hero h1 { font-size: clamp(44px, 7vw, 100px); line-height: .97; letter-spacing: -.035em; margin: 0 0 22px; max-width: 14ch; }
    .hero .lead { max-width: 600px; font-size: 19px; line-height: 1.6; color: rgba(255,255,255,.84); margin: 0; }
    .rating-line { display: flex; align-items: center; gap: 10px; margin-top: 26px; color: rgba(255,255,255,.88); }
    .stars { position: relative; display: inline-block; letter-spacing: 2px; line-height: 1; font-size: 18px; }
    .stars-base { color: rgba(255,255,255,.22); }
    .stars-fill { position: absolute; left: 0; top: 0; overflow: hidden; white-space: nowrap; color: #f5b83d; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 56px; padding: 0 28px; border-radius: 999px; background: var(--accent); color: var(--accent-ink); text-decoration: none; font-weight: 600; font-size: 16px; }
    .btn.light { background: rgba(255,255,255,.08); color: #fff; border: 1px solid rgba(255,255,255,.3); }
    .btn.dark { background: var(--ink); color: #fff; }
    h2 { font-size: clamp(34px, 4.4vw, 58px); line-height: 1.03; letter-spacing: -.025em; margin-bottom: 28px; }
    section { padding: clamp(64px, 8vw, 120px) 0; }
    .note { color: var(--muted); margin: -12px 0 26px; max-width: 640px; }
    .facts { margin-top: -70px; position: relative; z-index: 3; }
    .facts-card { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); background: #fff; border-radius: 26px; box-shadow: 0 30px 80px -30px rgba(12,15,19,.35); overflow: hidden; }
    .facts-card div { padding: 26px 28px; border-left: 1px solid var(--line); display: grid; gap: 4px; }
    .facts-card div:first-child { border-left: 0; }
    .facts-card strong { font-family: Fraunces, Georgia, serif; font-weight: 550; font-size: 22px; }
    .facts-card span { color: var(--muted); font-size: 14.5px; }
    .facts-card .stars-base { color: rgba(17,20,24,.14); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 18px; }
    .card { background: #fff; border: 1px solid var(--line); border-radius: 26px; padding: 28px 26px; box-shadow: 0 8px 24px -12px rgba(12,15,19,.14); }
    .card .num { font-family: Fraunces, Georgia, serif; font-style: italic; font-size: 22px; color: rgba(17,20,24,.25); }
    .card h3 { font-size: 25px; margin: 14px 0 10px; }
    .card p, .trust p { color: var(--muted); line-height: 1.6; margin: 0; }
    .card-link { display: inline-block; margin-top: 18px; font-weight: 650; text-decoration: none; font-size: 14.5px; }
    .reviews { background: var(--dark); color: #f5f3ee; }
    .reviews-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 48px; align-items: center; }
    .reviews p { color: rgba(245,243,238,.7); font-size: 18px; line-height: 1.65; }
    .rating-card { justify-self: center; width: min(100%, 400px); text-align: center; padding: 36px 30px; border-radius: 32px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.14); }
    .rating-big { font-family: Fraunces, Georgia, serif; font-size: 120px; line-height: 1; letter-spacing: -.05em; margin: 8px 0; }
    .rating-card .stars { font-size: 28px; }
    .gallery { display: grid; grid-template-columns: repeat(12, 1fr); grid-auto-rows: 150px; gap: 16px; }
    .g { position: relative; margin: 0; overflow: hidden; border-radius: 26px; }
    .g img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .g1 { grid-column: span 7; grid-row: span 4; } .g2, .g3 { grid-column: span 5; grid-row: span 2; } .g4 { display: none; }
    .g figcaption { position: absolute; left: 14px; bottom: 14px; padding: 6px 11px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: #fff; background: rgba(8,10,13,.55); }
    .why { background: #efebe3; }
    .why-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 56px; align-items: center; }
    .why img { width: 100%; aspect-ratio: 4/5; object-fit: cover; border-radius: 32px; display: block; }
    .why p { font-size: 18px; line-height: 1.65; color: #3b4149; }
    .area { padding-top: 0; }
    .area-card { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); background: var(--dark); color: #f5f3ee; border-radius: 34px; overflow: hidden; }
    .area-info { padding: clamp(30px, 4.5vw, 60px); }
    .area-info p { color: rgba(245,243,238,.7); line-height: 1.6; }
    .area-info ul { list-style: none; padding: 0; margin: 24px 0 30px; }
    .area-info li { padding: 14px 0; border-top: 1px solid rgba(255,255,255,.1); }
    .area-info small { display: block; font-size: 11.5px; letter-spacing: .16em; text-transform: uppercase; color: rgba(245,243,238,.6); }
    .area-card iframe { width: 100%; min-height: 460px; height: 100%; border: 0; display: block; }
    details { border-bottom: 1px solid var(--line); }
    summary { cursor: pointer; font-family: Fraunces, Georgia, serif; font-size: 23px; padding: 22px 0; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    details p { color: var(--muted); margin: 0 0 22px; line-height: 1.65; }
    footer { background: var(--dark); color: rgba(245,243,238,.7); padding: 70px 0 110px; }
    .foot-cta { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 24px; padding-bottom: 48px; border-bottom: 1px solid rgba(255,255,255,.1); }
    footer h2 { color: #fff; margin: 0; }
    .foot-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 28px; padding-top: 44px; }
    .foot-grid strong { display: block; font-family: Fraunces, Georgia, serif; font-weight: 500; color: #fff; font-size: 24px; margin-bottom: 8px; }
    .foot-grid a, .foot-grid span { display: block; text-decoration: none; margin: 4px 0; }
    .callbar { display: none; }
    @media (max-width: 760px) {
      .wrap { width: calc(100% - 32px); }
      .hero::after { background: linear-gradient(180deg, rgba(6,8,11,.7), rgba(6,8,11,.2) 26%, rgba(6,8,11,.7) 58%, var(--dark)); }
      .hero .wrap { padding: 110px 0 110px; }
      .actions { display: grid; }
      .gallery { grid-template-columns: 1fr 1fr; grid-auto-rows: auto; gap: 10px; }
      .g { border-radius: 18px; } .g1 { grid-column: 1 / -1; aspect-ratio: 4/3; } .g2, .g3 { grid-column: span 1; aspect-ratio: 1; }
      .facts-card div { border-left: 0; }
      .callbar { display: grid; grid-template-columns: auto auto 1fr; gap: 8px; position: fixed; left: 12px; right: 12px; bottom: 12px; z-index: 20; padding: 8px; border-radius: 22px; background: rgba(12,15,19,.86); }
      .callbar a { display: flex; align-items: center; justify-content: center; min-height: 50px; padding: 0 16px; border-radius: 16px; text-decoration: none; font-weight: 700; color: #fff; background: rgba(255,255,255,.1); }
      .callbar a.call { background: var(--accent); color: var(--accent-ink); }
      .callbar a.quote { background: #fff; color: #0b0d11; }
      /* Keep the header clear of the hero copy: the hero wrap padding must not reach the brand row. */
      .hero .brand .wrap { padding: 0; }
      .brand .wrap { gap: 12px; }
      .brand-name { min-width: 0; font-size: 18px; line-height: 1.15; }
      .brand-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .brand .btn { flex: none; white-space: nowrap; min-height: 46px; padding: 0 16px; font-size: 15px; }
      .callbar { transition: transform .4s ease, opacity .3s ease; }
      body:not(.past-hero) .callbar { transform: translateY(calc(100% + 24px)); opacity: 0; pointer-events: none; }
    }
    @media (max-width: 420px) {
      .brand-name { font-size: 17px; }
      .brand .btn { padding: 0 14px; font-size: 14px; }
    }
  </style>
</head>
<body>
  <section class="hero" id="top">
    <div class="brand"><div class="wrap"><a class="brand-name" href="#top"><span class="mark">${e(monogram(site.name))}</span><span class="brand-label">${e(site.name)}</span></a><a class="btn" href="${call}">${e(site.phone)}</a></div></div>
    <div class="wrap">
      <p class="kicker">${e(site.kicker)} · ${e(site.place)}</p>
      <h1>${e(site.headline)}</h1>
      <p class="lead">${e(site.tagline)}</p>
      <div class="actions">
        <a class="btn" href="${call}">Call ${e(site.phone)}</a>
        <a class="btn light" href="${text}">Text us</a>
      </div>
      ${hasRating ? `<div class="rating-line">${stars(site.rating!)} <span><strong>${e(site.rating!)}</strong> · ${reviews.toLocaleString("en-US")} Google ${reviewWord}</span></div>` : ""}
    </div>
  </section>
  <div class="facts"><div class="wrap"><div class="facts-card">
    <div>${hasRating ? stars(site.rating!) : ""}<strong>${hasRating ? `${e(site.rating!)} on Google` : e(site.city)}</strong><span>${hasRating ? `${reviews.toLocaleString("en-US")} customer ${reviewWord}` : "Local service area"}</span></div>
    <div><strong>${e(site.city)}</strong><span>Serving ${e(site.state)} locals &amp; nearby areas</span></div>
    <div><strong>Hours</strong><span>${e(site.hours)}</span></div>
    <div><strong><a href="${call}" style="text-decoration:none">${e(site.phone)}</a></strong><span>Call or text for a free quote</span></div>
  </div></div></div>
  <main>
    <section id="services"><div class="wrap">
      <p class="kicker">Services</p>
      <h2>What ${e(site.name)} can do for you</h2>
      <div class="grid">${services}</div>
    </div></section>
    ${hasRating ? `<section class="reviews" id="reviews"><div class="wrap reviews-grid"><div><p class="kicker">Reviews</p><h2>Rated ${e(site.rating!)} stars on Google</h2><p>${e(site.name)} has a ${e(site.rating!)}-star Google rating from ${reviews.toLocaleString("en-US")} ${reviewWord}.</p><div class="actions"><a class="btn" href="${call}">Call now</a></div></div><div class="rating-card"><div class="kicker">Google rating</div><div class="rating-big">${e(site.rating!)}</div>${stars(site.rating!)}<p>Based on <strong>${reviews.toLocaleString("en-US")}</strong> Google ${reviewWord}</p></div></div></section>` : ""}
    ${gallerySection}
    <section class="why"><div class="wrap why-grid">
      <img src="${e(site.gallery[0] ?? hero)}" alt="${e(site.name)} ${site.customGallery ? "work" : "sample"} photo" loading="lazy" referrerpolicy="no-referrer" />
      <div><p class="kicker">Why choose us</p><h2>Local, reachable, and easy to book</h2><p>${e(site.about)}</p></div>
    </div></section>
    <section class="area" id="area"><div class="wrap"><div class="area-card">
      <div class="area-info">
        <p class="kicker">Service area</p>
        <h2>Proudly serving ${e(site.city)}</h2>
        <p>Based in ${e(site.place)}. Call to confirm we cover your address.</p>
        <ul>
          <li><small>Location</small>${e(site.address)}</li>
          <li><small>Hours</small>${hours}</li>
          <li><small>Phone</small><a href="${call}">${e(site.phone)}</a></li>
          ${email ? `<li><small>Email</small>${email}</li>` : ""}
        </ul>
        <a class="btn" href="${e(mapsLink(site.address))}" target="_blank" rel="noreferrer">Get directions →</a>
      </div>
      <iframe title="Map of ${e(site.name)}" src="${e(mapsEmbedSrc(site.address))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div></div></section>
    <section id="faq"><div class="wrap">
      <p class="kicker">FAQ</p>
      <h2>Questions customers ask</h2>
      ${faqs}
    </div></section>
  </main>
  <footer>
    <div class="wrap">
      <div class="foot-cta"><div><p class="kicker">Ready when you are</p><h2>Get your free quote today</h2></div><div class="actions" style="margin:0"><a class="btn" href="${call}">Call ${e(site.phone)}</a><a class="btn light" href="${text}">Text us</a></div></div>
      <div class="foot-grid">
        <div><strong>${e(site.name)}</strong><span>${e(site.nicheLabel)} in ${e(site.place)}</span>${hasRating ? `<div class="rating-line">${stars(site.rating!)} <span>${e(site.rating!)} · ${reviews.toLocaleString("en-US")} Google ${reviewWord}</span></div>` : ""}</div>
        <div><a href="${call}">${e(site.phone)}</a>${email}<span>${e(site.address)}</span></div>
        <div><span>${hours}</span></div>
      </div>
    </div>
  </footer>
  <div class="callbar"><a class="call" href="${call}">Call</a><a href="${text}">Text</a><a class="quote" href="${call}">Free quote →</a></div>
  <script>(function(){var h=document.querySelector(".hero");function u(){var b=h?h.getBoundingClientRect().bottom:0;document.body.classList.toggle("past-hero",b<80);}addEventListener("scroll",u,{passive:true});addEventListener("resize",u);u();})();</script>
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
