"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { NICHES, nicheLabel } from "@/lib/niches";
import { US_STATES } from "@/lib/states";

type Demo = { slug: string; name: string; niche: string; city: string; state: string; rating: string | number | null };

export function HomeClient({ demos }: { demos: Demo[] }) {
  const [busy, setBusy] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [error, setError] = useState("");

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/preview/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          niche: form.get("niche"),
          city: form.get("city"),
          state: form.get("state"),
          phone: form.get("phone"),
        }),
      });
      const data = (await response.json()) as { slug?: string; error?: string };
      if (!response.ok || !data.slug) throw new Error(data.error || "Could not generate the preview.");
      window.location.href = `/preview/${data.slug}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate the preview.");
      setBusy(false);
    }
  }

  async function checkout() {
    setCheckoutBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error || "Checkout could not start.");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout could not start.");
      setCheckoutBusy(false);
    }
  }

  return (
    <div className="sd-shell">
      <div className="sd-wrap">
        <nav className="sd-nav">
          <Link className="sd-logo" href="/">Site<span>Drop</span></Link>
          <div className="sd-actions">
            <a className="sd-btn secondary" href="#demos">Live demos</a>
            <a className="sd-btn" href="#generate">Generate preview</a>
          </div>
        </nav>

        <section className="sd-hero">
          <p className="sd-kicker">Custom websites for local pros</p>
          <h1>Built first. Pay $249 only if you love it.</h1>
          <p className="sd-lead">
            SiteDrop builds a sharp, mobile-first website for local businesses before anyone pays.
            Open the preview, call from the page, and launch it for a one-time $249 — no monthly agency fee.
          </p>
        </section>

        <section className="sd-section" id="generate" style={{ paddingTop: 12 }}>
          <p className="sd-kicker">Generate your instant preview</p>
          <h2>See your site before you pay.</h2>
          <form className="sd-form" onSubmit={generate}>
            <input name="name" required maxLength={90} placeholder="Business name" />
            <select name="niche" defaultValue="general" aria-label="Niche">
              {NICHES.map((niche) => <option key={niche} value={niche}>{nicheLabel(niche)}</option>)}
            </select>
            <input name="city" required maxLength={80} placeholder="City" />
            <select name="state" required defaultValue="" aria-label="State">
              <option value="" disabled>State</option>
              {US_STATES.map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
            </select>
            <input name="phone" required maxLength={32} placeholder="Phone" />
            <button className="sd-btn signal" type="submit" disabled={busy}>
              {busy ? "Building…" : "Generate My Free Preview"}
            </button>
          </form>
          {error ? <p className="sd-muted">{error}</p> : null}
        </section>

        <section className="sd-section" id="demos">
          <p className="sd-kicker">Live interactive demos</p>
          <h2>Real local businesses, already previewed.</h2>
          <div className="sd-demo">
            {demos.map((demo) => (
              <a key={demo.slug} href={`/preview/${demo.slug}`}>
                <span>
                  <strong>{demo.name}</strong>
                  <br />
                  <span className="sd-muted">{nicheLabel(demo.niche)} · {demo.city}, {demo.state}</span>
                </span>
                <span>{demo.rating ? `${Number(demo.rating).toFixed(1)}★` : "Preview"}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="sd-section">
          <p className="sd-kicker">How it works</p>
          <h2>Three steps. No retainer.</h2>
          <div className="sd-grid">
            <article className="sd-card"><p className="sd-kicker">01</p><h3>We build the preview</h3><p className="sd-muted">Your name, city, phone, hours, and services go onto a mobile site you can open immediately.</p></article>
            <article className="sd-card"><p className="sd-kicker">02</p><h3>You decide on your phone</h3><p className="sd-muted">Tap through the live page. If it feels like your business, claim it. If not, you owe nothing.</p></article>
            <article className="sd-card"><p className="sd-kicker">03</p><h3>Pay $249 and it goes live</h3><p className="sd-muted">Checkout unlocks the banner-free site, a customize editor, and a ready-to-host ZIP for your domain.</p></article>
          </div>
        </section>

        <section className="sd-section" id="pricing">
          <p className="sd-kicker">Flat-rate pricing</p>
          <h2>One payment. The site is yours to launch.</h2>
          <div className="sd-grid">
            <article className="sd-card">
              <p className="sd-price">$249</p>
              <p className="sd-muted">One-time. No monthly agency fee.</p>
              <button className="sd-btn signal" type="button" onClick={checkout} disabled={checkoutBusy}>
                {checkoutBusy ? "Opening checkout…" : "Claim a site — $249"}
              </button>
            </article>
            <article className="sd-card">
              <h3>What is included</h3>
              <ul className="sd-muted">
                <li>Custom mobile website</li>
                <li>Click-to-call and quote form</li>
                <li>Google Maps embed</li>
                <li>Instant live page after payment</li>
                <li>Downloadable site for your own domain</li>
              </ul>
            </article>
            <article className="sd-card">
              <h3>After you pay</h3>
              <p className="sd-muted">The claimed page marks the order delivered, opens the editor, and publishes the banner-free site automatically. No handoff queue.</p>
            </article>
          </div>
        </section>

        <footer className="sd-footer">
          <p>SiteDrop · Custom websites for local pros across all 50 states.</p>
        </footer>
      </div>
    </div>
  );
}
