import { ClaimBanner, ClaimButton } from "@/components/ClaimBanner";
import { QuoteForm } from "@/components/QuoteForm";
import { BeforeAfterSlider } from "@/components/site/BeforeAfterSlider";
import { SiteMotion, Stars } from "@/components/site/SiteMotion";
import {
  IconArrow,
  IconArrowDown,
  IconCheck,
  IconClock,
  IconMail,
  IconMessage,
  IconPhone,
  IconPin,
  nicheIcon,
  serviceIcon,
} from "@/components/site/icons";
import { mapsEmbedSrc, mapsLink, smsHref, telHref } from "@/lib/format";
import { defaultAccent, type SiteModel } from "@/lib/site-model";
import "@/app/site-lux.css";

const BEFORE_AFTER_NICHES = new Set([
  "pressure-washing",
  "auto-detailing",
  "landscaping",
  "handyman",
]);

function readableInk(hex: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#0b0d10";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.28 ? "#07090d" : "#ffffff";
}

function splitHours(hours: string): string[] {
  return hours
    .split(/,\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function monogram(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  const letters = words.slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "");
  return letters.join("") || "•";
}

export function BusinessSite({ site, mode }: { site: SiteModel; mode: "preview" | "live" }) {
  const accent = site.accent || defaultAccent(site.niche);
  const accentInk = readableInk(accent);
  const ratingValue = site.rating ? Number(site.rating) : null;
  const reviews = site.reviewCount ?? 0;
  const hasRating = ratingValue !== null && Number.isFinite(ratingValue) && ratingValue > 0;
  const call = telHref(site.phone);
  const text = smsHref(site.phone, `Hi ${site.name}, I found your website and would like a quote.`);
  const hoursParts = splitHours(site.hours);
  const showGallery = mode === "preview" || site.showGallery;
  const ownPhotos = mode === "live" && site.customGallery;
  const heroWords = site.headline.trim().split(/\s+/);
  const heroTail = heroWords.length > 2 ? heroWords.pop() : null;
  const heroHead = heroWords.join(" ");
  const galleryPhotos = ownPhotos ? site.gallery : [site.hero, ...site.gallery].slice(0, 4);
  const showBeforeAfter = BEFORE_AFTER_NICHES.has(site.niche);
  const beforeAfterSrc = site.niche === "pressure-washing" ? site.hero : (site.gallery[0] ?? site.hero);

  const marqueeItems = [
    ...(hasRating ? [`★ ${site.rating} ON GOOGLE (${reviews.toLocaleString("en-US")} REVIEWS)`] : []),
    ...site.services.map((s) => s.title.toUpperCase()),
    site.place.toUpperCase(),
    "FREE QUOTES",
  ];

  return (
    <div
      className="site lx"
      data-niche={site.niche}
      data-mode={mode}
      style={{
        ["--site-accent" as string]: accent,
        ["--accent" as string]: accent,
        ["--accent-ink" as string]: accentInk,
      }}
    >
      <SiteMotion />
      {mode === "preview" ? <ClaimBanner name={site.name} slug={site.slug} price={site.priceLabel} /> : null}

      <section className="lx-hero" id="top">
        <div className="lx-hero-media" style={{ backgroundImage: `url(${site.hero})` }} aria-hidden="true" />
        <div className="lx-hero-shade" aria-hidden="true" />
        <div className="lx-hero-sweep" aria-hidden="true" />
        <div className="lx-hero-glow" aria-hidden="true" />

        <header className="lx-nav">
          <div className="lx-wrap lx-nav-inner">
            <a className="lx-brand" href="#top" aria-label={`${site.name} home`}>
              <span className="lx-brand-mark" aria-hidden="true">{monogram(site.name)}</span>
              <span className="lx-brand-text">
                <span className="lx-brand-name">{site.name}</span>
                <span className="lx-brand-sub">{site.nicheLabel} · {site.place}</span>
              </span>
            </a>
            <nav className="lx-nav-links" aria-label="Sections">
              {showBeforeAfter ? <a href="#transform">Before &amp; After</a> : null}
              <a href="#services">Services</a>
              <a href="#reviews">Reviews</a>
              {showGallery ? <a href="#gallery">Gallery</a> : null}
              <a href="#area">Area</a>
              <a href="#faq">FAQ</a>
            </nav>
            <a className="lx-btn lx-btn-accent lx-nav-call" href={call}>
              <IconPhone />
              <span>{site.phone}</span>
            </a>
          </div>
        </header>

        <div className="lx-wrap lx-hero-inner">
          <div className="lx-hero-copy">
            <div className="lx-hero-badges lx-hero-in" style={{ ["--d" as string]: "0ms" }}>
              <span className="lx-eyebrow">
                <span className="lx-eyebrow-ico">{nicheIcon(site.niche)}</span>
                {site.kicker} · {site.place}
              </span>
              {hasRating ? (
                <a className="lx-rating-pill" href="#reviews">
                  <Stars rating={ratingValue!} className="lx-stars-xs" />
                  <strong>{site.rating}</strong>
                  <span className="lx-rating-pill-sep">·</span>
                  <span>{reviews.toLocaleString("en-US")} Google review{reviews === 1 ? "" : "s"}</span>
                </a>
              ) : null}
            </div>

            <h1 className="lx-hero-title lx-hero-in" style={{ ["--d" as string]: "80ms" }}>
              {heroHead}
              {heroTail ? <> <em className="lx-hero-accent">{heroTail}</em></> : null}
            </h1>

            <p className="lx-hero-lead lx-hero-in" style={{ ["--d" as string]: "160ms" }}>{site.tagline}</p>

            <div className="lx-hero-actions lx-hero-in" style={{ ["--d" as string]: "240ms" }}>
              <a className="lx-btn lx-btn-accent lx-btn-lg lx-btn-glow" href={call}>
                <IconPhone />
                <span>Call {site.phone}</span>
              </a>
              <a className="lx-btn lx-btn-glass lx-btn-lg" href="#quote">
                <span>Get a free quote</span>
                <IconArrow />
              </a>
            </div>
          </div>
        </div>

        <a className="lx-scroll-cue" href={showBeforeAfter ? "#transform" : "#services"} aria-label="Scroll down">
          <IconArrowDown />
        </a>
      </section>

      <div className="lx-marquee" aria-label="Services and highlights">
        <div className="lx-marquee-track">
          {[0, 1].map((dup) => (
            <div className="lx-marquee-group" key={dup} aria-hidden={dup === 1}>
              {marqueeItems.map((item, idx) => (
                <span className="lx-marquee-item" key={`${dup}-${idx}`}>
                  <span className="lx-marquee-dot" aria-hidden="true" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="lx-facts" aria-label="Business highlights">
        <div className="lx-wrap">
          <div className="lx-facts-grid" data-reveal>
            <div className="lx-fact lx-fact-featured">
              <span className="lx-fact-ico">{hasRating ? <Stars rating={ratingValue!} className="lx-stars-sm" /> : <IconPin />}</span>
              <strong>
                {hasRating ? (
                  <>
                    <span data-count-to={ratingValue!} data-count-decimals="1">{site.rating}</span> on Google
                  </>
                ) : (
                  site.city
                )}
              </strong>
              <span>
                {hasRating ? (
                  <>
                    <span data-count-to={reviews}>{reviews.toLocaleString("en-US")}</span> customer review{reviews === 1 ? "" : "s"}
                  </>
                ) : (
                  "Local service area"
                )}
              </span>
            </div>
            <div className="lx-fact">
              <span className="lx-fact-ico"><IconPin /></span>
              <strong>{site.city}, {site.state}</strong>
              <span>Local service &amp; nearby areas</span>
            </div>
            <div className="lx-fact">
              <span className="lx-fact-ico"><IconClock /></span>
              <strong>Hours</strong>
              <span>{site.hours}</span>
            </div>
            <div className="lx-fact">
              <span className="lx-fact-ico"><IconPhone /></span>
              <strong><a href={call}>{site.phone}</a></strong>
              <span>Call or text for a free quote</span>
            </div>
          </div>
        </div>
      </section>

      {showBeforeAfter ? (
        <section className="lx-section lx-ba-section" id="transform">
          <div className="lx-wrap">
            <div className="lx-head lx-head-split lx-head-light" data-reveal>
              <div>
                <p className="lx-kicker lx-kicker-light"><span>01</span> Interactive preview</p>
                <h2>See the <em>difference</em> in one swipe</h2>
              </div>
              <p className="lx-head-note">
                Drag the handle left and right. Your site comes with this interactive comparison built in — swap in your real before &amp; after job photos anytime.
              </p>
            </div>
            <div data-reveal style={{ ["--d" as string]: "100ms" }}>
              <BeforeAfterSlider
                src={beforeAfterSrc}
                alt={`${site.name} ${site.nicheLabel}`}
                businessName={site.name}
                mode={mode}
              />
            </div>
          </div>
        </section>
      ) : null}

      <section className="lx-section lx-services" id="services">
        <div className="lx-wrap">
          <div className="lx-head lx-head-split" data-reveal>
            <div>
              <p className="lx-kicker"><span>{showBeforeAfter ? "02" : "01"}</span> Services</p>
              <h2>What {site.name} <em>does best</em></h2>
            </div>
            <p className="lx-head-note">
              Pick a service and request a free quote. Clear pricing before any work begins.
            </p>
          </div>
          <div className="lx-bento">
            {site.services.map((service, index) => (
              <article
                className={`lx-service${index === 0 ? " lx-service-hero" : ""}`}
                key={service.title}
                data-reveal
                style={{ ["--d" as string]: `${index * 70}ms` }}
              >
                <div className="lx-service-top">
                  <span className="lx-service-ico">{serviceIcon(site.niche, index)}</span>
                  <span className="lx-service-num">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h3>{service.title}</h3>
                <p>{service.detail}</p>
                <a className="lx-service-link" href="#quote">
                  <span>Request free quote</span>
                  <IconArrow />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="lx-section lx-reviews" id="reviews">
        <div className="lx-reviews-aura" aria-hidden="true" />
        <div className="lx-wrap lx-reviews-grid">
          <div className="lx-reviews-copy" data-reveal>
            <p className="lx-kicker lx-kicker-light"><span>{showBeforeAfter ? "03" : "02"}</span> Verified reputation</p>
            {hasRating ? (
              <>
                <h2>Rated <em>{site.rating} stars</em> on Google</h2>
                <p className="lx-reviews-lead">
                  {site.name} holds a {site.rating}-star rating across {reviews.toLocaleString("en-US")} Google review{reviews === 1 ? "" : "s"} in {site.place}.
                  Read what locals say, then call or text to book.
                </p>
              </>
            ) : (
              <>
                <h2>Local service in <em>{site.city}</em></h2>
                <p className="lx-reviews-lead">Easy to reach, easy to book, and focused on doing the job right.</p>
              </>
            )}
            <div className="lx-reviews-actions">
              <a className="lx-btn lx-btn-accent lx-btn-glow" href={call}><IconPhone /><span>Call {site.phone}</span></a>
              <a className="lx-btn lx-btn-outline-light" href={mapsLink(site.name + " " + site.address)} target="_blank" rel="noreferrer">
                <span>See on Google Maps</span><IconArrow />
              </a>
            </div>
          </div>
          {hasRating ? (
            <div className="lx-rating-card" data-reveal style={{ ["--d" as string]: "120ms" }}>
              <div className="lx-rating-card-top">
                <span className="lx-google-g" aria-hidden="true">G</span>
                <span>Google rating</span>
              </div>
              <div className="lx-rating-big" data-count-to={ratingValue!} data-count-decimals="1">{site.rating}</div>
              <Stars rating={ratingValue!} className="lx-stars-lg" />
              <p className="lx-rating-count">
                Based on <strong data-count-to={reviews}>{reviews.toLocaleString("en-US")}</strong> Google review{reviews === 1 ? "" : "s"}
              </p>
              <div className="lx-rating-foot">
                <IconPin /> {site.place}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {showGallery ? (
        <section className="lx-section lx-gallery-section" id="gallery">
          <div className="lx-wrap">
            <div className="lx-head lx-head-split" data-reveal>
              <div>
                <p className="lx-kicker"><span>{showBeforeAfter ? "04" : "03"}</span> {ownPhotos ? "Our work" : "Sample photo layout"}</p>
                <h2>{ownPhotos ? <>A closer look <em>at our work</em></> : <>Your own photos <em>go right here</em></>}</h2>
              </div>
              {!ownPhotos ? (
                <p className="lx-head-note site-gallery-note">
                  {mode === "preview"
                    ? "Sample placeholders. After claiming, swap in your own photos or hide this gallery in 1 click."
                    : "Sample photos. Replace them with your own photo links or hide this gallery anytime in your editor."}
                </p>
              ) : null}
            </div>
            <div className={`lx-gallery lx-gallery-n${galleryPhotos.length}`} data-reveal>
              {galleryPhotos.map((src, index) => (
                <figure className={`lx-gallery-item lx-gallery-${index + 1}`} key={`${src}-${index}`}>
                  <img
                    src={src}
                    alt={`${site.name} ${ownPhotos ? "work" : "sample"} photo ${index + 1}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  {!ownPhotos ? <figcaption>Sample photo</figcaption> : null}
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="lx-section lx-why">
        <div className="lx-wrap lx-why-grid">
          <div className="lx-why-media" data-reveal>
            <img src={site.gallery[0] ?? site.hero} alt={`${site.name} ${site.customGallery ? "work" : "sample"} photo`} loading="lazy" referrerPolicy="no-referrer" />
            {!ownPhotos ? <span className="lx-sample-chip">Sample photo</span> : null}
            <div className="lx-why-badge">
              <span className="lx-why-badge-ico">{nicheIcon(site.niche)}</span>
              <span>
                <strong>{site.nicheLabel}</strong>
                {site.place}
              </span>
            </div>
          </div>
          <div className="lx-why-copy" data-reveal style={{ ["--d" as string]: "120ms" }}>
            <p className="lx-kicker"><span>{showBeforeAfter ? "05" : "04"}</span> Why choose us</p>
            <h2>Local, reachable, <em>and easy to book</em></h2>
            <p className="lx-why-about">{site.about}</p>
            <ul className="lx-why-list">
              <li>
                <span className="lx-check"><IconCheck /></span>
                <div>
                  <strong>{hasRating ? `Rated ${site.rating} stars on Google` : `Local to ${site.city}`}</strong>
                  <span>{hasRating ? `From ${reviews.toLocaleString("en-US")} Google review${reviews === 1 ? "" : "s"}` : `Serving ${site.place}`}</span>
                </div>
              </li>
              <li>
                <span className="lx-check"><IconCheck /></span>
                <div>
                  <strong>Free quotes</strong>
                  <span>Clear pricing before the work starts</span>
                </div>
              </li>
              <li>
                <span className="lx-check"><IconCheck /></span>
                <div>
                  <strong>Direct contact</strong>
                  <span>Call or text <a href={call}>{site.phone}</a></span>
                </div>
              </li>
              <li>
                <span className="lx-check"><IconCheck /></span>
                <div>
                  <strong>Hours</strong>
                  <span>{site.hours}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="lx-section lx-area" id="area">
        <div className="lx-wrap">
          <div className="lx-area-card" data-reveal>
            <div className="lx-area-info">
              <p className="lx-kicker lx-kicker-light"><span>{showBeforeAfter ? "06" : "05"}</span> Service area</p>
              <h2>Proudly serving <em>{site.city}</em></h2>
              <p className="lx-area-lead">Based in {site.place}. Call to confirm we cover your address.</p>
              <ul className="lx-area-list">
                <li>
                  <IconPin />
                  <span><small>Location</small>{site.address}</span>
                </li>
                <li>
                  <IconClock />
                  <span>
                    <small>Hours</small>
                    {hoursParts.map((part) => <span className="lx-hours-line" key={part}>{part}</span>)}
                  </span>
                </li>
                <li>
                  <IconPhone />
                  <span><small>Phone</small><a href={call}>{site.phone}</a></span>
                </li>
                {site.email ? (
                  <li>
                    <IconMail />
                    <span><small>Email</small><a href={`mailto:${site.email}`}>{site.email}</a></span>
                  </li>
                ) : null}
              </ul>
              <a className="lx-btn lx-btn-accent" href={mapsLink(site.address)} target="_blank" rel="noreferrer">
                <span>Get directions</span><IconArrow />
              </a>
            </div>
            <div className="lx-area-map">
              <iframe
                className="site-map"
                title={`Map of ${site.name}`}
                src={mapsEmbedSrc(site.address)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="lx-map-pin" aria-hidden="true">
                <IconPin />
                <span>{site.city}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lx-section lx-faq site-faq" id="faq">
        <div className="lx-wrap lx-faq-grid">
          <div className="lx-faq-head" data-reveal>
            <p className="lx-kicker"><span>{showBeforeAfter ? "07" : "06"}</span> FAQ</p>
            <h2>Questions <em>customers ask</em></h2>
            <p className="lx-faq-note">Don&apos;t see your question? Call or text and get a straight answer.</p>
            <a className="lx-btn lx-btn-dark" href={call}><IconPhone /><span>{site.phone}</span></a>
          </div>
          <div className="lx-faq-list" data-reveal style={{ ["--d" as string]: "100ms" }}>
            {site.faqs.map((faq, index) => (
              <details key={faq.q} open={index === 0}>
                <summary>
                  <span>{faq.q}</span>
                  <span className="lx-faq-plus" aria-hidden="true" />
                </summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="lx-section lx-quote" id="quote">
        <div className="lx-wrap">
          <div className="lx-quote-card" data-reveal>
            <div className="lx-quote-side">
              <p className="lx-kicker lx-kicker-light"><span>{showBeforeAfter ? "08" : "07"}</span> Free quote</p>
              <h2>Tell {site.name} <em>what you need</em></h2>
              <p>Send a few details and the business can follow up by phone with timing and a clear estimate.</p>
              <div className="lx-quote-contact">
                <a href={call}><span className="lx-quote-ico"><IconPhone /></span><span><small>Call</small>{site.phone}</span></a>
                <a href={text}><span className="lx-quote-ico"><IconMessage /></span><span><small>Text</small>Send a message</span></a>
              </div>
            </div>
            <div className="lx-quote-form">
              <QuoteForm slug={site.slug} services={site.services.map((service) => service.title)} />
            </div>
          </div>
        </div>
      </section>

      {mode === "preview" ? (
        <section className="lx-section lx-claim" id="claim">
          <div className="lx-wrap">
            <div className="lx-claim-card" data-reveal>
              <div className="lx-claim-glow" aria-hidden="true" />
              <div className="lx-claim-copy">
                <p className="lx-claim-tag"><span className="lx-dot" /> Built &amp; ready to launch</p>
                <h2>This site is already built for <em>{site.name}</em>.</h2>
                <p className="lx-claim-lead">
                  Your real name, phone number, Google rating, and {site.city} service area are already live on this page.
                  Pay once, own it outright — zero monthly agency retainers.
                </p>
                <ul className="lx-claim-includes">
                  <li><IconCheck /> Phone-first agency design ready to share today</li>
                  <li><IconCheck /> Instant tap-to-call, tap-to-text &amp; quote form</li>
                  <li><IconCheck /> Easy editor for your text, photos, and brand color</li>
                  <li><IconCheck /> Downloadable site files + step-by-step launch guide</li>
                </ul>
              </div>
              <div className="lx-claim-buy">
                <span className="lx-claim-badge">One-time · No monthly fees</span>
                <p className="lx-claim-buy-price">{site.priceLabel}</p>
                <p className="lx-claim-buy-sub">Pay once. Yours to keep forever.</p>
                <ClaimButton slug={site.slug} price={site.priceLabel} label={`Claim this site for ${site.priceLabel}`} />
                <p className="lx-claim-secure">Instant delivery · Secure checkout by Stripe</p>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <footer className="lx-footer site-footer">
        <div className="lx-wrap">
          <div className="lx-footer-cta" data-reveal>
            <div>
              <p className="lx-kicker lx-kicker-light">Ready when you are</p>
              <h2>Get your free quote <em>today</em></h2>
            </div>
            <div className="lx-footer-cta-actions">
              <a className="lx-btn lx-btn-accent lx-btn-lg lx-btn-glow" href={call}><IconPhone /><span>Call {site.phone}</span></a>
              <a className="lx-btn lx-btn-outline-light lx-btn-lg" href={text}><IconMessage /><span>Text us</span></a>
            </div>
          </div>
          <div className="lx-footer-grid">
            <div className="lx-footer-brand">
              <span className="lx-brand-mark" aria-hidden="true">{monogram(site.name)}</span>
              <strong>{site.name}</strong>
              <p>{site.nicheLabel} in {site.place}</p>
              {hasRating ? (
                <p className="lx-footer-rating"><Stars rating={ratingValue!} className="lx-stars-sm" /> {site.rating} · {reviews.toLocaleString("en-US")} Google reviews</p>
              ) : null}
            </div>
            <div>
              <p className="lx-footer-title">Contact</p>
              <a href={call}>{site.phone}</a>
              {site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : null}
              <a href={mapsLink(site.address)} target="_blank" rel="noreferrer">{site.address}</a>
            </div>
            <div>
              <p className="lx-footer-title">Hours</p>
              {hoursParts.map((part) => <span key={part}>{part}</span>)}
            </div>
            <div>
              <p className="lx-footer-title">Explore</p>
              {showBeforeAfter ? <a href="#transform">Before &amp; After</a> : null}
              <a href="#services">Services</a>
              <a href="#reviews">Reviews</a>
              <a href="#area">Service area</a>
              <a href="#quote">Free quote</a>
            </div>
          </div>
          <div className="lx-footer-bottom">
            <p>© {new Date().getFullYear()} {site.name} · {site.place}</p>
            {mode === "live" ? <p>Your site is live and ready to share.</p> : <p>Website preview by SiteDrop</p>}
          </div>
        </div>
      </footer>

      <div className="site-callbar lx-callbar">
        <a className="lx-callbar-btn lx-callbar-call" href={call}><IconPhone /><span>Call</span></a>
        <a className="lx-callbar-btn lx-callbar-text" href={text}><IconMessage /><span>Text</span></a>
        <a className="lx-callbar-btn lx-callbar-quote" href="#quote"><span>Free quote</span><IconArrow /></a>
      </div>
    </div>
  );
}
