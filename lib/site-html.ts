import { escapeHtml, mapsEmbedSrc, mapsLink, smsHref, telHref } from "./format";
import { buildFaviconDataUri } from "./og-image";
import { defaultAccent, type SiteModel } from "./site-model";

const BEFORE_AFTER_NICHES = new Set([
  "pressure-washing",
  "auto-detailing",
  "landscaping",
  "handyman",
]);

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

function monogram(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "•";
}

/** Static download version of the business site, styled to match the v3 live design. */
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
  const isBarber = site.niche === "barbershop";
  const primaryCta = site.cta || (isBarber ? "Book a chair" : "Get a free quote");
  const favicon = buildFaviconDataUri(site.name, site.niche, site.accent);
  const stars = (rating: string) => {
    const pct = Math.max(0, Math.min(100, (Number(rating) / 5) * 100));
    return `<span class="stars" role="img" aria-label="${e(rating)} out of 5 stars"><span class="stars-base">★★★★★</span><span class="stars-fill" style="width:${pct}%">★★★★★</span></span>`;
  };
  const call = e(telHref(site.phone));
  const text = e(
    smsHref(
      site.phone,
      isBarber
        ? `Hi ${site.name}, I found your website and would like to book a chair.`
        : `Hi ${site.name}, I found your website and would like a quote.`,
    ),
  );
  const heroWords = site.headline.trim().split(/\s+/);
  const heroTail = heroWords.length > 2 ? heroWords.pop() : null;
  const heroHead = heroWords.join(" ");

  const marqueeItems = [
    ...(hasRating ? [`★ ${site.rating} ON GOOGLE (${reviews.toLocaleString("en-US")} REVIEWS)`] : []),
    ...site.services.map((s) => s.title.toUpperCase()),
    site.place.toUpperCase(),
    isBarber ? "WALK-INS & APPOINTMENTS" : "FREE QUOTES",
  ];
  const marqueeGroup = marqueeItems
    .map((item) => `<span class="m-item"><span class="m-dot"></span>${e(item)}</span>`)
    .join("");

  const showBeforeAfter = BEFORE_AFTER_NICHES.has(site.niche);
  const baSrc = site.niche === "pressure-washing" ? hero : (gallery[0] ?? hero);
  const beforeAfterSection = showBeforeAfter
    ? `<section class="ba-sec" id="transform"><div class="wrap"><p class="kicker" style="color:rgba(255,255,255,.65)">Interactive preview</p><h2 style="color:#fff">See the <em>difference</em> in one swipe</h2><div class="ba-stage" id="ba-stage"><img class="ba-img" src="${e(baSrc)}" alt="${e(site.name)} after sample" /><div class="ba-clip" id="ba-clip" style="clip-path:inset(0 50% 0 0)"><img class="ba-img ba-dirty" src="${e(baSrc)}" alt="${e(site.name)} before sample" /></div><span class="ba-pill ba-b">Before</span><span class="ba-pill ba-a">After</span><div class="ba-line" id="ba-line" style="left:50%"><div class="ba-knob">↔</div></div><input class="ba-range" id="ba-range" type="range" min="6" max="94" value="50" aria-label="Compare before and after" /></div><p class="ba-note">Sample effect — replace with your own real job photos anytime in your editor.</p></div></section>`
    : "";

  let signatureSection = "";
  if (site.niche === "barbershop") {
    const rows = site.services
      .map(
        (s, i) =>
          `<a class="b-row" href="${call}"><span class="b-num">${String(i + 1).padStart(2, "0")}</span><div class="b-txt"><strong>${e(s.title)}</strong><p>${e(s.detail)}</p></div><span class="b-go">Call to book →</span></a>`,
      )
      .join("");
    signatureSection = `<section class="sig"><div class="wrap"><div class="b-card"><p class="kicker" style="color:rgba(255,255,255,.65)">Chair menu</p><h2 style="color:#fff">Crafted cuts &amp; <em>sharp finishes</em></h2><div class="b-list">${rows}</div></div></div></section>`;
  } else if (site.niche === "auto-detailing" || site.niche === "pressure-washing") {
    const cards = site.tiers
      .map(
        (t, i) =>
          `<article class="tier${i === 1 ? " feat" : ""}"><span class="t-tag">${i === 1 ? "Most requested" : `Package 0${i + 1}`}</span><h3>${e(t.name)}</h3><p>${e(t.blurb)}</p><ul>${t.items.map((it) => `<li>✓ ${e(it)}</li>`).join("")}</ul><a class="btn${i === 1 ? "" : " dark"}" href="${call}">Get a free quote →</a></article>`,
      )
      .join("");
    signatureSection = `<section class="sig"><div class="wrap"><p class="kicker">${site.niche === "auto-detailing" ? "Detailing packages" : "Wash packages"}</p><h2>Choose your <em>package</em></h2><div class="tiers">${cards}</div></div></section>`;
  }

  const services = site.services
    .map(
      (service, i) =>
        `<article class="card${i === 0 ? " card-hero" : ""}"><div class="card-top"><span class="num">${String(i + 1).padStart(2, "0")}</span></div><h3>${e(service.title)}</h3><p>${e(service.detail)}</p><a class="card-link" href="${call}">${isBarber ? "Call to book →" : "Request free quote →"}</a></article>`,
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
  <meta name="description" content="${e(site.tagline)}" />
  <link rel="icon" href="${favicon}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;1,600;1,700&family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <style>
    :root { --accent: ${e(accent)}; --accent-ink: ${e(accentInk)}; --ink: #0b0f17; --muted: #525d6d; --surface: #f4f8fc; --dark: #070b12; --dark2: #101724; }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; font-family: 'Outfit', system-ui, sans-serif; color: var(--ink); background: var(--surface); -webkit-font-smoothing: antialiased; overflow-x: clip; }
    a { color: inherit; }
    .wrap { width: min(1180px, calc(100% - 36px)); margin: 0 auto; }
    .hero { position: relative; min-height: min(820px, 94vh); display: flex; flex-direction: column; justify-content: space-between; color: #fff; overflow: hidden; background: var(--dark); }
    .hero-bg { position: absolute; inset: 0; background: url('${e(hero)}') center/cover no-repeat; animation: kb 24s ease-in-out infinite; }
    @keyframes kb { 0%,100% { transform: scale(1.03); } 50% { transform: scale(1.1); } }
    .hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(100deg, rgba(5,9,16,.84) 0%, rgba(5,9,16,.48) 54%, rgba(5,9,16,.18) 100%), linear-gradient(180deg, rgba(5,9,16,.48) 0%, transparent 32%, rgba(5,9,16,.86) 100%); }
    .hero > .brand, .hero > .hero-body { position: relative; z-index: 2; }
    .brand { padding: 24px 0; }
    .brand .wrap { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .brand-name { display: inline-flex; align-items: center; gap: 12px; font-weight: 800; font-size: 18px; text-decoration: none; }
    .mark { width: 42px; height: 42px; border-radius: 13px; background: var(--accent); color: var(--accent-ink); display: inline-flex; align-items: center; justify-content: center; font-weight: 900; font-size: 15px; }
    .hero-body { padding: 48px 0 64px; }
    .badges { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
    .pill { display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 999px; background: rgba(7,11,18,.58); border: 1px solid rgba(255,255,255,.22); font-size: 13px; font-weight: 700; text-decoration: none; backdrop-filter: blur(12px); }
    .stars { position: relative; display: inline-block; color: rgba(255,255,255,.28); letter-spacing: 1px; }
    .stars-fill { position: absolute; left: 0; top: 0; overflow: hidden; color: #f6b73c; white-space: nowrap; }
    h1 { font-size: clamp(40px, 7.6vw, 84px); line-height: 1.02; letter-spacing: -.03em; font-weight: 900; margin: 0; max-width: 14ch; }
    h1 em, h2 em { font-family: 'Fraunces', Georgia, serif; font-style: italic; font-weight: 700; color: var(--accent); }
    .lead { font-size: clamp(16.5px, 2vw, 20px); line-height: 1.55; max-width: 48ch; color: rgba(255,255,255,.88); margin: 18px 0 0; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; padding: 0 24px; border-radius: 999px; background: var(--accent); color: var(--accent-ink); text-decoration: none; font-weight: 800; font-size: 15px; }
    .btn.light { background: rgba(255,255,255,.14); color: #fff; border: 1px solid rgba(255,255,255,.32); }
    .btn.dark { background: var(--dark); color: #fff; }
    .marquee { background: var(--accent); color: var(--accent-ink); overflow: hidden; padding: 13px 0; font-weight: 900; font-size: 12.5px; letter-spacing: .12em; }
    .m-track { display: flex; width: max-content; animation: marq 32s linear infinite; }
    .m-group { display: flex; align-items: center; gap: 26px; padding-right: 26px; }
    .m-item { display: inline-flex; align-items: center; gap: 26px; white-space: nowrap; }
    .m-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: .55; }
    @keyframes marq { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    section { padding: clamp(54px, 7.5vw, 96px) 0; }
    .facts { padding-top: 32px; padding-bottom: 0; }
    .facts-card { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .facts-card > div { background: #fff; border: 1px solid rgba(11,15,23,.09); border-radius: 20px; padding: 20px; }
    .facts-card strong { display: block; font-size: 19px; font-weight: 800; }
    .facts-card span { display: block; color: var(--muted); font-size: 13.5px; margin-top: 4px; }
    .kicker { font-size: 12px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); margin: 0 0 10px; }
    h2 { font-size: clamp(30px, 4.8vw, 50px); line-height: 1.04; letter-spacing: -.025em; font-weight: 900; margin: 0 0 16px; }
    .ba-sec { background: var(--dark); color: #fff; }
    .ba-stage { position: relative; aspect-ratio: 16/9; border-radius: 24px; overflow: hidden; margin-top: 24px; user-select: none; }
    .ba-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
    .ba-clip { position: absolute; inset: 0; }
    .ba-dirty { filter: grayscale(.68) brightness(.52) contrast(1.18) sepia(.28); }
    .ba-pill { position: absolute; top: 14px; z-index: 3; padding: 6px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
    .ba-b { left: 14px; background: rgba(7,11,18,.78); color: #fff; }
    .ba-a { right: 14px; background: var(--accent); color: var(--accent-ink); }
    .ba-line { position: absolute; top: 0; bottom: 0; width: 2px; background: #fff; z-index: 3; pointer-events: none; }
    .ba-knob { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 44px; height: 44px; border-radius: 50%; background: var(--accent); color: var(--accent-ink); display: flex; align-items: center; justify-content: center; font-weight: 900; box-shadow: 0 8px 24px rgba(0,0,0,.35); }
    .ba-range { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; z-index: 4; margin: 0; }
    .ba-note { color: rgba(255,255,255,.68); font-size: 13.5px; margin-top: 12px; }
    .sig { background: #eaf1f8; }
    .b-card { background: linear-gradient(155deg, var(--dark), var(--dark2)); border-radius: 28px; padding: clamp(24px, 4vw, 48px); color: #fff; }
    .b-list { display: flex; flex-direction: column; margin-top: 12px; }
    .b-row { display: flex; align-items: center; gap: 16px; padding: 18px 8px; border-bottom: 1px solid rgba(255,255,255,.1); text-decoration: none; }
    .b-num { color: var(--accent); font-weight: 800; font-size: 13px; }
    .b-txt { flex: 1; }
    .b-txt strong { display: block; font-size: 18px; }
    .b-txt p { margin: 4px 0 0; font-size: 14px; color: rgba(255,255,255,.72); }
    .b-go { color: var(--accent); font-weight: 700; font-size: 13.5px; white-space: nowrap; }
    .tiers { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; margin-top: 24px; }
    .tier { background: #fff; border: 1px solid rgba(11,15,23,.09); border-radius: 24px; padding: 26px; display: flex; flex-direction: column; gap: 14px; }
    .tier.feat { background: linear-gradient(155deg, var(--dark), var(--dark2)); color: #fff; }
    .t-tag { align-self: flex-start; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .1em; padding: 5px 10px; border-radius: 999px; background: rgba(11,15,23,.07); }
    .tier.feat .t-tag { background: var(--accent); color: var(--accent-ink); }
    .tier h3 { margin: 0; font-size: 24px; }
    .tier p { margin: 0; color: var(--muted); font-size: 14.5px; }
    .tier.feat p { color: rgba(255,255,255,.74); }
    .tier ul { list-style: none; padding: 0; margin: 4px 0 auto; display: flex; flex-direction: column; gap: 8px; font-size: 14.5px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-top: 28px; }
    .card { background: #fff; border: 1px solid rgba(11,15,23,.09); border-radius: 24px; padding: 26px; display: flex; flex-direction: column; }
    .card-hero { background: var(--dark); color: #fff; }
    .card-hero p { color: rgba(255,255,255,.76); }
    .num { font-size: 12px; font-weight: 900; color: var(--muted); letter-spacing: .12em; }
    .card-hero .num { color: var(--accent); }
    .card h3 { font-size: 22px; font-weight: 800; margin: 14px 0 8px; }
    .card p { color: var(--muted); margin: 0; line-height: 1.6; font-size: 15px; }
    .card-link { margin-top: 20px; text-decoration: none; font-weight: 800; font-size: 14px; }
    .reviews { background: var(--dark); color: #fff; }
    .reviews-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 36px; align-items: center; }
    .rating-card { background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.14); border-radius: 28px; padding: 32px; text-align: center; }
    .rating-big { font-size: 72px; font-weight: 900; line-height: .95; }
    .gallery { display: grid; grid-template-columns: repeat(12, 1fr); grid-auto-rows: 135px; gap: 14px; margin-top: 24px; }
    .g { position: relative; margin: 0; border-radius: 20px; overflow: hidden; }
    .g1 { grid-column: span 7; grid-row: span 3; }
    .g2, .g3 { grid-column: span 5; grid-row: span 2; }
    .g4 { grid-column: span 7; grid-row: span 2; }
    .g img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .g figcaption { position: absolute; left: 10px; bottom: 10px; padding: 4px 10px; border-radius: 999px; background: rgba(7,11,18,.78); color: #fff; font-size: 11px; font-weight: 700; }
    .note { color: var(--muted); font-size: 14.5px; margin: 0; }
    .area-card { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); border-radius: 28px; overflow: hidden; background: var(--dark); color: #fff; }
    .area-info { padding: clamp(28px, 4vw, 48px); }
    .area-info ul { list-style: none; padding: 0; margin: 20px 0 24px; display: grid; gap: 12px; }
    .area-info small { display: block; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: rgba(255,255,255,.55); }
    .area-card iframe { width: 100%; height: 100%; min-height: 360px; border: 0; }
    details { border-bottom: 1px solid rgba(11,15,23,.12); }
    summary { cursor: pointer; font-weight: 800; font-size: 18px; padding: 18px 0; list-style: none; }
    summary::-webkit-details-marker { display: none; }
    details p { color: var(--muted); margin: 0 0 18px; line-height: 1.65; }
    footer { background: var(--dark); color: rgba(246,248,252,.72); padding: 64px 0 112px; }
    .foot-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 28px; padding-top: 32px; }
    .foot-grid strong { display: block; color: #fff; font-size: 20px; margin-bottom: 8px; }
    .foot-grid a, .foot-grid span { display: block; padding: 3px 0; text-decoration: none; font-size: 14.5px; }
    .callbar { display: none; position: fixed; left: 12px; right: 12px; bottom: 12px; z-index: 40; padding: 6px; border-radius: 999px; background: rgba(7,11,18,.92); gap: 6px; backdrop-filter: blur(14px); }
    .callbar a { flex: 1; text-align: center; padding: 12px; border-radius: 999px; text-decoration: none; font-weight: 800; font-size: 14px; background: rgba(255,255,255,.12); color: #fff; }
    .callbar a:first-child { background: var(--accent); color: var(--accent-ink); }
    @media (max-width: 720px) {
      .brand .btn { display: none; }
      .actions { flex-direction: column; }
      .actions .btn { width: 100%; }
      .ba-stage { aspect-ratio: 4/3; }
      .gallery { grid-auto-rows: 110px; }
      .g1 { grid-column: span 12; grid-row: span 3; }
      .g2, .g3 { grid-column: span 6; grid-row: span 2; }
      .callbar { display: flex; }
    }
    @media (prefers-reduced-motion: reduce) { .m-track, .hero-bg { animation: none; } .m-track { flex-wrap: wrap; } }
  </style>
</head>
<body>
  <section class="hero" id="top">
    <div class="hero-bg" aria-hidden="true"></div>
    <div class="brand"><div class="wrap"><a class="brand-name" href="#top"><span class="mark">${e(monogram(site.name))}</span><span>${e(site.name)}</span></a><a class="btn" href="${call}">Call ${e(site.phone)}</a></div></div>
    <div class="hero-body"><div class="wrap">
      <div class="badges">
        <span class="pill">${e(site.kicker)} · ${e(site.place)}</span>
        ${hasRating ? `<a class="pill" href="#reviews">${stars(site.rating!)} <strong>${e(site.rating!)}</strong> · ${reviews.toLocaleString("en-US")} Google ${reviewWord}</a>` : ""}
      </div>
      <h1>${e(heroHead)}${heroTail ? ` <em>${e(heroTail)}</em>` : ""}</h1>
      <p class="lead">${e(site.tagline)}</p>
      <div class="actions"><a class="btn" href="${call}">Call ${e(site.phone)}</a><a class="btn light" href="${text}">Text us →</a></div>
    </div></div>
  </section>
  <div class="marquee"><div class="m-track"><div class="m-group">${marqueeGroup}</div><div class="m-group" aria-hidden="true">${marqueeGroup}</div></div></div>
  <section class="facts"><div class="wrap"><div class="facts-card">
    <div><strong>${hasRating ? `${e(site.rating!)} on Google` : e(site.city)}</strong><span>${hasRating ? `${reviews.toLocaleString("en-US")} customer ${reviewWord}` : "Local service area"}</span></div>
    <div><strong>${e(site.place)}</strong><span>Local service &amp; nearby areas</span></div>
    <div><strong>Hours</strong><span>${e(site.hours)}</span></div>
    <div><strong><a href="${call}">${e(site.phone)}</a></strong><span>${isBarber ? "Call or text to book" : "Call or text for a free quote"}</span></div>
  </div></div></section>
  ${beforeAfterSection}
  ${signatureSection}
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
  <footer><div class="wrap"><h2>${e(primaryCta)} <em>today</em></h2><div class="actions"><a class="btn" href="${call}">Call ${e(site.phone)}</a><a class="btn light" href="${text}">Text us</a></div><div class="foot-grid"><div><strong>${e(site.name)}</strong><span>${e(site.nicheLabel)} in ${e(site.place)}</span></div><div><a href="${call}">${e(site.phone)}</a>${email}<a href="${e(mapsLink(site.address))}" target="_blank" rel="noreferrer">${e(site.address)}</a></div><div><span>${hours}</span></div></div></div></footer>
  <div class="callbar"><a href="${call}">Call</a><a href="${text}">Text</a></div>
  ${showBeforeAfter ? `<script>(function(){var r=document.getElementById('ba-range'),c=document.getElementById('ba-clip'),l=document.getElementById('ba-line');if(!r||!c||!l)return;r.addEventListener('input',function(){var v=r.value;c.style.clipPath='inset(0 '+(100-v)+'% 0 0)';l.style.left=v+'%';});})();</script>` : ""}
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
