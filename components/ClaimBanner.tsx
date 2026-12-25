"use client";

import { useState } from "react";

export function useClaim(slug: string) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function claim() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error || "Checkout could not start.");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout could not start.");
      setBusy(false);
    }
  }

  return { busy, error, claim };
}

export function ClaimBanner({ name, slug, price = "$249" }: { name: string; slug: string; price?: string }) {
  const { busy, error, claim } = useClaim(slug);

  return (
    <div className="claim-banner lx-claimbar" role="region" aria-label="Claim this website">
      <div className="claim-banner-inner lx-claimbar-inner">
        <div className="lx-claimbar-copy">
          <span className="lx-claimbar-tag"><span className="lx-dot" />Private preview</span>
          <p>
            Built for <strong>{name}</strong>
            <span className="lx-claimbar-sub"> · This website is yours for <strong>{price}</strong> one-time, no monthly fees</span>
          </p>
          {error ? <p className="lx-claim-error">{error}</p> : null}
        </div>
        <div className="lx-claimbar-actions">
          <a className="lx-claimbar-link" href="#claim">What&apos;s included</a>
          <button className="sd-btn lx-claim-btn" type="button" onClick={claim} disabled={busy}>
            {busy ? "Opening checkout…" : <>Claim this site <span className="lx-claim-price">{price}</span></>}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ClaimButton({ slug, price, label }: { slug: string; price: string; label?: string }) {
  const { busy, error, claim } = useClaim(slug);
  return (
    <div className="lx-claim-cta">
      <button className="lx-btn lx-btn-claim" type="button" onClick={claim} disabled={busy}>
        <span>{busy ? "Opening secure checkout…" : label ?? `Claim this website for ${price}`}</span>
        <span className="lx-btn-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </button>
      {error ? <p className="lx-claim-error">{error}</p> : null}
    </div>
  );
}
