"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type LeadView = {
  slug: string;
  name: string;
  tagline: string | null;
  phone: string;
  email: string | null;
  address: string;
  hours: string;
  services: string | null;
  accent_color: string | null;
  niche: string;
  show_sample_gallery?: boolean | null;
  gallery_urls?: string | null;
};

export function ClaimedClient({
  previewMode,
  lead,
  editToken,
}: {
  previewMode: boolean;
  lead: LeadView | null;
  editToken: string;
}) {
  const [current, setCurrent] = useState(lead);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
    } catch {
      setCopied("");
      setMessage("Could not copy. Select the link and copy it yourself.");
    }
  }

  async function createBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/claimed/setup", {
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
    const data = (await response.json()) as { lead?: LeadView; error?: string };
    setBusy(false);
    if (!response.ok || !data.lead) {
      setMessage(data.error || "Could not create the site.");
      return;
    }
    window.location.reload();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!current) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/site/customize", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        tagline: form.get("tagline"),
        phone: form.get("phone"),
        email: form.get("email"),
        address: form.get("address"),
        hours: form.get("hours"),
        services: form.get("services"),
        accent_color: form.get("accent_color"),
        show_sample_gallery: form.get("show_sample_gallery") === "on",
        gallery_urls: form.get("gallery_urls") ?? "",
      }),
    });
    const data = (await response.json()) as { lead?: LeadView; error?: string };
    setBusy(false);
    if (!response.ok || !data.lead) {
      setMessage(data.error || "Could not save changes.");
      return;
    }
    setCurrent(data.lead);
    setMessage("Saved. Your live site is updated.");
  }

  async function saveHandoff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/claimed", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        preferred_domain: form.get("preferred_domain"),
        owner_email: form.get("owner_email"),
        notes: form.get("notes"),
      }),
    });
    setMessage(response.ok ? "Domain notes saved." : "Could not save domain notes.");
  }

  const siteUrl = current && origin ? `${origin}/site/${current.slug}` : "";
  const editUrl = origin ? `${origin}/api/claimed/edit?token=${encodeURIComponent(editToken)}` : "";

  return (
    <div className="sd-shell">
      <div className="sd-wrap">
        <nav className="sd-nav">
          <Link className="sd-logo" href="/">Site<span>Drop</span></Link>
        </nav>
        <section className="sd-hero">
          <p className="sd-kicker">{previewMode ? "Preview checkout" : "Payment confirmed"}</p>
          <h1>Your site is live.</h1>
          <p className="sd-lead">
            Payment is verified and your banner-free website is published. Follow the short guide below,
            then update any details you want customers to see.
          </p>
        </section>

        {!current ? (
          <section className="sd-card stack">
            <h2 className="claim-title" style={{ fontSize: 36 }}>Add the business details</h2>
            <p className="sd-muted">This checkout was started without a preview. Enter the business and the live site publishes immediately.</p>
            <form className="editor-grid" onSubmit={createBusiness}>
              <input name="name" required placeholder="Business name" />
              <input name="niche" required placeholder="Niche, e.g. handyman" defaultValue="general" />
              <input name="city" required placeholder="City" />
              <input name="state" required placeholder="State, e.g. OH" maxLength={2} />
              <input name="phone" required placeholder="Phone" />
              <button className="sd-btn signal" disabled={busy} type="submit">Publish my site</button>
            </form>
          </section>
        ) : (
          <>
            <section className="sd-card launch-guide">
              <p className="sd-kicker">What to do next</p>
              <h2 className="claim-title">Your New Website: Step-by-Step Guide (What to Do Next)</h2>
              <p className="sd-muted">
                You do not need to be technical. These four steps are all most owners need.
              </p>

              <article className="launch-step">
                <p className="sd-kicker">Step 1</p>
                <h3>Bookmark & Save Your Private Edit Link</h3>
                <p>
                  This private link is how you get back in to edit your website. Bookmark it now.
                  You can come back to this exact link anytime to update your site. Keep it private —
                  it is for you, not for customers.
                </p>
                <p className="launch-url">{editUrl}</p>
                <button className="sd-btn" type="button" disabled={!editUrl} onClick={() => copy("edit", editUrl)}>
                  {copied === "edit" ? "Private edit link copied" : "Copy Private Edit Link"}
                </button>
              </article>

              <article className="launch-step">
                <p className="sd-kicker">Step 2</p>
                <h3>Check & Customize Your Details</h3>
                <p>
                  Look over your phone number, business hours, services, prices, and tagline.
                  Update anything that is wrong in the form right below. When you click Save changes,
                  the live site at <a href={siteUrl}>{siteUrl}</a> updates immediately.
                </p>
              </article>

              <article className="launch-step">
                <p className="sd-kicker">Step 3</p>
                <h3>Put Your New Website Link Everywhere</h3>
                <p>
                  Copy your live website link and paste it into your Google Business Profile /
                  Google Maps listing, your Instagram and Facebook bio, and your text-message signature.
                  That way customers can find you and request a quote.
                </p>
                <p className="launch-url">{siteUrl}</p>
                <div className="sd-actions">
                  <button className="sd-btn" type="button" disabled={!siteUrl} onClick={() => copy("live", siteUrl)}>
                    {copied === "live" ? "Live site link copied" : "Copy Live Site Link"}
                  </button>
                  <a className="sd-btn secondary" href={siteUrl}>Open live site</a>
                </div>
              </article>

              <article className="launch-step">
                <p className="sd-kicker">Step 4</p>
                <h3>Optional: Use Your Own .com Domain</h3>
                <p>
                  Your website already works at the live link above. If you want a .com address,
                  buy the domain on Namecheap or GoDaddy, then use that company&apos;s forwarding setting
                  to send visitors to your live site URL. That usually takes about two minutes.
                </p>
                <p>
                  Or click Download Website .zip below and upload the unzipped folder to a free host
                  such as Netlify Drop. Keep the photos folder next to index.html. The ZIP also includes
                  START-HERE.txt with these same steps and both of your links.
                </p>
                <a className="sd-btn secondary" href="/api/export-site">
                  Download Website .zip
                </a>
              </article>
            </section>

            <section className="sd-card" style={{ marginTop: 14 }}>
              <p className="sd-kicker">Customize & launch</p>
              <h2 className="claim-title" style={{ fontSize: 36, marginBottom: 12 }}>Edit the live site</h2>
              <form className="editor-grid" onSubmit={save}>
                <input name="name" required defaultValue={current.name} placeholder="Business name" />
                <input name="tagline" defaultValue={current.tagline ?? ""} placeholder="Tagline" />
                <input name="phone" required defaultValue={current.phone} placeholder="Phone" />
                <input name="email" type="email" defaultValue={current.email ?? ""} placeholder="Email" />
                <input name="address" defaultValue={current.address} placeholder="Address" />
                <input name="hours" defaultValue={current.hours} placeholder="Hours" />
                <textarea name="services" rows={5} defaultValue={current.services ?? ""} placeholder="Services, one per line. Add a price if you want, e.g. Full detail — from $199" />
                <input name="accent_color" defaultValue={current.accent_color ?? ""} placeholder="Accent color, e.g. #1C7C8C" />
                <label className="gallery-toggle">
                  <input type="checkbox" name="show_sample_gallery" defaultChecked={current.show_sample_gallery !== false} />
                  <span><strong>Show sample photo gallery</strong><br /><span className="sd-muted">Uncheck to hide the sample photos. Your live site and download will show your hero, reviews, services, and quote form instead.</span></span>
                </label>
                <textarea name="gallery_urls" rows={3} defaultValue={current.gallery_urls ?? ""} placeholder="Optional: your own photo links, one per line (up to 3, starting with https://). These replace the sample photos." />
                <button className="sd-btn" disabled={busy} type="submit">{busy ? "Saving…" : "Save changes"}</button>
              </form>
            </section>
            <section className="sd-card" style={{ marginTop: 14 }}>
              <p className="sd-kicker">Optional domain notes</p>
              <form className="editor-grid" onSubmit={saveHandoff}>
                <input name="preferred_domain" placeholder="Preferred domain" />
                <input name="owner_email" type="email" placeholder="Email" />
                <textarea name="notes" rows={3} placeholder="Notes" />
                <button className="sd-btn secondary" type="submit">Save notes</button>
              </form>
            </section>
          </>
        )}
        {message ? <p className="sd-muted">{message}</p> : null}
      </div>
    </div>
  );
}
