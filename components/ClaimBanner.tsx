"use client";

import { useState } from "react";

export function ClaimBanner({ name, slug, price = "$249" }: { name: string; slug: string; price?: string }) {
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

  return (
    <div className="claim-banner">
      <div className="claim-banner-inner">
        <p>
          Custom website preview built for <strong>{name}</strong> — Love how this looks? Claim & launch it on your domain for{" "}
          <strong>{price} one-time</strong> (no monthly agency fees).
          {error ? ` ${error}` : ""}
        </p>
        <button className="sd-btn" type="button" onClick={claim} disabled={busy}>
          {busy ? "Opening checkout…" : `Claim This Site — ${price}`}
        </button>
      </div>
    </div>
  );
}
