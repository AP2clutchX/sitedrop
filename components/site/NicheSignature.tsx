import { IconArrow, IconCheck, IconPhone } from "@/components/site/icons";
import { telHref } from "@/lib/format";
import type { SiteModel } from "@/lib/site-model";

const SEASONAL_LANDSCAPING = [
  { season: "Spring", title: "Spring Reset", detail: "Bed cleanup, fresh edging, mulch, and first-of-season cuts." },
  { season: "Summer", title: "Weekly Care", detail: "Consistent mowing, crisp walkways, and trimmed hedges." },
  { season: "Fall", title: "Fall Cleanup", detail: "Leaf removal, cutbacks, and getting turf ready for winter." },
  { season: "Year-Round", title: "Property Upkeep", detail: "Scheduled visits tailored to your yard size and goals." },
];

const MECHANIC_STEPS = [
  { step: "01", title: "Call or text your spot", detail: "Tell us what your car is doing and where it is parked — driveway, office, or lot." },
  { step: "02", title: "We bring the shop to you", detail: "No tow truck, no waiting room, and no rearranging your whole day." },
  { step: "03", title: "Clear estimate first", detail: "We diagnose the issue and give you straightforward pricing before any work starts." },
];

export function NicheSignature({
  site,
  stepNum,
}: {
  site: SiteModel;
  stepNum: string;
}) {
  const call = telHref(site.phone);

  if (site.niche === "barbershop") {
    return (
      <section className="lx-section lx-sig lx-sig-barber" id="menu">
        <div className="lx-wrap">
          <div className="lx-barber-card" data-reveal>
            <div className="lx-barber-head">
              <div>
                <p className="lx-kicker lx-kicker-light"><span>{stepNum}</span> Chair menu</p>
                <h2>Crafted cuts &amp; <em>sharp finishes</em></h2>
              </div>
              <p className="lx-barber-note">
                Walk-ins &amp; appointments in {site.place}. Call ahead or request a chair time online.
              </p>
            </div>

            <div className="lx-barber-list">
              {site.services.map((service, i) => (
                <a
                  key={service.title}
                  href="#quote"
                  data-select-service={service.title}
                  className="lx-barber-row"
                >
                  <div className="lx-barber-row-main">
                    <span className="lx-barber-num">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <strong>{service.title}</strong>
                      <p>{service.detail}</p>
                    </div>
                  </div>
                  <span className="lx-barber-dots" aria-hidden="true" />
                  <span className="lx-barber-cta">
                    Book <IconArrow />
                  </span>
                </a>
              ))}
            </div>

            <div className="lx-barber-foot">
              <a className="lx-btn lx-btn-accent lx-btn-glow" href={call}>
                <IconPhone />
                <span>Call to book · {site.phone}</span>
              </a>
              <a className="lx-btn lx-btn-outline-light" href="#quote">
                <span>Request a chair time</span>
                <IconArrow />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (site.niche === "auto-detailing" || site.niche === "pressure-washing") {
    const isDetailing = site.niche === "auto-detailing";
    return (
      <section className="lx-section lx-sig lx-sig-tiers" id="packages">
        <div className="lx-wrap">
          <div className="lx-head lx-head-split" data-reveal>
            <div>
              <p className="lx-kicker"><span>{stepNum}</span> {isDetailing ? "Detailing packages" : "Wash packages"}</p>
              <h2>
                {isDetailing ? (
                  <>Pick your level of <em>showroom clean</em></>
                ) : (
                  <>Matched to every <em>exterior surface</em></>
                )}
              </h2>
            </div>
            <p className="lx-head-note">
              {isDetailing
                ? `Every package is performed right at your driveway, office, or apartment in ${site.city}. Tap one for a fast custom quote.`
                : `Choose the coverage you need in ${site.city}. We confirm exact pricing before any work begins.`}
            </p>
          </div>

          <div className="lx-tier-grid">
            {site.tiers.map((tier, index) => {
              const featured = index === 1;
              const matchService = site.services[Math.min(index, site.services.length - 1)]?.title ?? tier.name;
              return (
                <article
                  key={tier.name}
                  className={`lx-tier${featured ? " is-featured" : ""}`}
                  data-reveal
                  style={{ ["--d" as string]: `${index * 80}ms` }}
                >
                  <div className="lx-tier-top">
                    <span className="lx-tier-tag">{featured ? "Most requested" : `Package 0${index + 1}`}</span>
                    <h3>{tier.name}</h3>
                    <p className="lx-tier-blurb">{tier.blurb}</p>
                  </div>
                  <ul className="lx-tier-items">
                    {tier.items.map((item) => (
                      <li key={item}>
                        <span className="lx-tier-check"><IconCheck /></span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#quote"
                    data-select-service={matchService}
                    className={`lx-btn ${featured ? "lx-btn-accent lx-btn-glow" : "lx-btn-ink"} lx-tier-btn`}
                  >
                    <span>Get a free quote</span>
                    <IconArrow />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (site.niche === "landscaping") {
    return (
      <section className="lx-section lx-sig lx-sig-seasons" id="seasons">
        <div className="lx-wrap">
          <div className="lx-head lx-head-split" data-reveal>
            <div>
              <p className="lx-kicker"><span>{stepNum}</span> Seasonal care</p>
              <h2>Sharp yards in <em>every season</em></h2>
            </div>
            <p className="lx-head-note">
              From one-time cleanups to dependable recurring visits across {site.place}.
            </p>
          </div>
          <div className="lx-season-grid">
            {SEASONAL_LANDSCAPING.map((item, index) => {
              const targetService = site.services[Math.min(index, site.services.length - 1)]?.title ?? item.title;
              return (
                <a
                  key={item.season}
                  href="#quote"
                  data-select-service={targetService}
                  className="lx-season-card"
                  data-reveal
                  style={{ ["--d" as string]: `${index * 70}ms` }}
                >
                  <span className="lx-season-pill">{item.season}</span>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                  <span className="lx-service-link"><span>Request quote</span><IconArrow /></span>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (site.niche === "mobile-mechanic") {
    return (
      <section className="lx-section lx-sig lx-sig-mechanic" id="how-it-works">
        <div className="lx-wrap">
          <div className="lx-mech-shell" data-reveal>
            <div className="lx-head lx-head-split lx-head-light">
              <div>
                <p className="lx-kicker lx-kicker-light"><span>{stepNum}</span> We come to you</p>
                <h2>Skip the tow truck in <em>{site.city}</em></h2>
              </div>
              <p className="lx-head-note">
                Driveway, workplace, or parking spot — {site.name} brings diagnostic tools and repair work straight to your vehicle.
              </p>
            </div>
            <div className="lx-mech-steps">
              {MECHANIC_STEPS.map((s) => (
                <div key={s.step} className="lx-mech-step">
                  <span className="lx-mech-num">{s.step}</span>
                  <h3>{s.title}</h3>
                  <p>{s.detail}</p>
                </div>
              ))}
            </div>
            <div className="lx-mech-chips">
              {site.services.map((svc) => (
                <a key={svc.title} href="#quote" data-select-service={svc.title} className="lx-chip-link">
                  <span>{svc.title}</span>
                  <IconArrow />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (site.niche === "handyman") {
    return (
      <section className="lx-section lx-sig lx-sig-handyman" id="punch-list">
        <div className="lx-wrap">
          <div className="lx-handy-card" data-reveal>
            <div>
              <p className="lx-kicker"><span>{stepNum}</span> Quick punch-list</p>
              <h2>Tap what needs <em>fixing</em></h2>
              <p className="lx-head-note">
                Pick a project below to jump straight into a fast quote with {site.name} — or call directly if you have a whole list.
              </p>
            </div>
            <div className="lx-handy-chips">
              {site.services.map((svc) => (
                <a key={svc.title} href="#quote" data-select-service={svc.title} className="lx-handy-chip">
                  <span>{svc.title}</span>
                  <IconArrow />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return null;
}
