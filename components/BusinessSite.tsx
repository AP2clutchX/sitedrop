import { ClaimBanner } from "@/components/ClaimBanner";
import { QuoteForm } from "@/components/QuoteForm";
import { mapsEmbedSrc, mapsLink, telHref } from "@/lib/format";
import { defaultAccent, type SiteModel } from "@/lib/site-model";

export function BusinessSite({ site, mode }: { site: SiteModel; mode: "preview" | "live" }) {
  const accent = site.accent || defaultAccent(site.niche);
  const ratingBadge = site.rating
    ? `${site.rating}★ · ${site.reviewCount ?? 0} Google Reviews`
    : `Serving ${site.place}`;

  return (
    <div className="site" data-niche={site.niche} style={{ ["--site-accent" as string]: accent }}>
      {mode === "preview" ? <ClaimBanner name={site.name} slug={site.slug} price={site.priceLabel} /> : null}
      <section
        className="site-hero-bleed"
        id="top"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(8,8,8,0.28), rgba(8,8,8,0.78)), url(${site.hero})` }}
      >
        <div className="site-wrap site-hero-inner">
          <header className="site-header site-header-hero">
            <a className="site-brand" href="#top">{site.name}</a>
            <a className="site-btn accent" href={telHref(site.phone)}>Call Now</a>
          </header>
          <p className="site-hero-kicker">{site.kicker} · {site.place}</p>
          <h1>{site.headline}</h1>
          <p className="site-hero-lead">{site.tagline}</p>
          <div className="site-rating-badge">{ratingBadge}</div>
          <div className="sd-actions">
            <a className="site-btn accent" href={telHref(site.phone)}>Call Now</a>
            <a className="site-btn site-btn-light" href="#quote">Get a Free Quote</a>
          </div>
        </div>
      </section>

      <div className="site-wrap">
        {mode === "preview" || site.showGallery ? (
          <section className="site-section">
            {mode === "live" && site.customGallery ? (
              <>
                <p className="sd-kicker">Our work</p>
                <h2>A closer look at our work</h2>
              </>
            ) : (
              <>
                <p className="sd-kicker">Sample photo layout</p>
                <h2>Your own photos go right here</h2>
                <p className="sd-muted site-gallery-note">
                  {mode === "preview"
                    ? "Preview placeholders — swap in your own photos or hide this gallery in 1 click after claiming."
                    : "Sample photos — replace them with your own photo links or hide this gallery anytime in your editor."}
                </p>
              </>
            )}
            <div className="site-gallery">
              {site.gallery.map((src, index) => (
                <img key={src} src={src} alt={`${site.name} ${site.customGallery ? "work" : "sample"} photo ${index + 1}`} loading="lazy" referrerPolicy="no-referrer" />
              ))}
            </div>
          </section>
        ) : null}

        <section className="site-trust">
          <p className="sd-kicker">Why locals choose {site.name}</p>
          <div className="site-trust-grid">
            <article><strong>Top-Rated in {site.city}</strong><span>{site.rating ? `${site.rating} stars from local customers` : "Trusted local service"}</span></article>
            <article><strong>Fast Free Estimates</strong><span>Clear pricing before the work starts</span></article>
            <article><strong>Direct Owner Communication</strong><span>Call {site.phone} and talk to the team</span></article>
            <article><strong>Local & Reliable</strong><span>{site.hours}</span></article>
          </div>
        </section>

        <section className="site-section" id="services">
          <p className="sd-kicker">Services</p>
          <h2>What {site.name} handles</h2>
          <div className="site-grid">
            {site.services.map((service) => (
              <article className="site-card" key={service.title}>
                <p className="site-price">{service.price}</p>
                <h3>{service.title}</h3>
                <p>{service.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="site-section">
          <p className="sd-kicker">Packages</p>
          <h2>Straightforward starting prices</h2>
          <div className="site-grid site-grid-3">
            {site.tiers.map((tier) => (
              <article className="site-card site-card-price" key={tier.name}>
                <p className="site-price">{tier.name}</p>
                <h3>{tier.price}</h3>
                <p>{tier.blurb}</p>
                <ul>
                  {tier.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="site-section">
          <p className="sd-kicker">About</p>
          <h2>Local, reachable, and easy to book</h2>
          <p className="site-lead">{site.about}</p>
          <p>
            {site.address}<br />
            {site.hours}<br />
            <a href={telHref(site.phone)}>{site.phone}</a>
            {site.email ? (<><br /><a href={`mailto:${site.email}`}>{site.email}</a></>) : null}
          </p>
          <a className="site-btn secondary" href={mapsLink(site.address)} target="_blank" rel="noreferrer">Directions</a>
        </section>

        <section className="site-section site-faq">
          <p className="sd-kicker">FAQ</p>
          <h2>Questions customers ask</h2>
          {site.faqs.map((faq) => (
            <details key={faq.q}>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </section>

        <section className="site-section" id="quote">
          <p className="sd-kicker">Request a free quote</p>
          <h2>Tell {site.name} what you need</h2>
          <QuoteForm slug={site.slug} services={site.services.map((service) => service.title)} />
        </section>

        <section className="site-section">
          <p className="sd-kicker">Find us</p>
          <h2>{site.place}</h2>
          <iframe
            className="site-map"
            title={`Map of ${site.name}`}
            src={mapsEmbedSrc(site.address)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>

        <footer className="site-footer">
          <p>{site.name} · {site.place} · <a href={telHref(site.phone)}>{site.phone}</a></p>
          {mode === "live" ? <p>Your site is live and ready to share.</p> : null}
        </footer>
      </div>
      {mode === "preview" ? <ClaimBanner name={site.name} slug={site.slug} price={site.priceLabel} /> : null}
      <div className="site-callbar">
        <a className="site-btn accent" style={{ width: "100%" }} href={telHref(site.phone)}>Call Now</a>
      </div>
    </div>
  );
}
