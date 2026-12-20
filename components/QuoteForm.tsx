"use client";

import { FormEvent, useState } from "react";

export function QuoteForm({ slug, services }: { slug: string; services: string[] }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    const response = await fetch("/api/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        slug,
        name: data.get("name"),
        phone: data.get("phone"),
        service: data.get("service"),
        message: data.get("message"),
        company: data.get("company"),
      }),
    });
    if (!response.ok) {
      setError("Could not send. Please call instead.");
      return;
    }
    form.reset();
    setSent(true);
  }

  if (sent) {
    return (
      <div className="quote-confirm">
        <p className="sd-kicker">Request received</p>
        <h3>Thanks. Your quote request is in.</h3>
        <p>The business can follow up by phone with timing and a clear estimate.</p>
      </div>
    );
  }

  return (
    <form className="quote-form" onSubmit={onSubmit}>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
      <input name="name" required maxLength={80} placeholder="Your name" />
      <input name="phone" required maxLength={32} placeholder="Phone number" />
      <select name="service" required defaultValue="">
        <option value="" disabled>Service needed</option>
        {services.map((service) => <option key={service} value={service}>{service}</option>)}
      </select>
      <textarea name="message" required maxLength={600} rows={4} placeholder="Tell us about the job" />
      <button className="site-btn accent" type="submit">Request a Free Quote</button>
      {error ? <p>{error}</p> : null}
    </form>
  );
}
