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
      <div className="quote-confirm lx-quote-confirm">
        <p className="sd-kicker">Request received</p>
        <h3>Thanks. Your quote request is in.</h3>
        <p>The business can follow up by phone with timing and a clear estimate.</p>
      </div>
    );
  }

  return (
    <form className="quote-form lx-form" onSubmit={onSubmit}>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
      <div className="lx-field">
        <label htmlFor="qf-name">Your name</label>
        <input id="qf-name" name="name" required maxLength={80} placeholder="Jane Smith" autoComplete="name" />
      </div>
      <div className="lx-field">
        <label htmlFor="qf-phone">Phone number</label>
        <input id="qf-phone" name="phone" type="tel" required maxLength={32} placeholder="(555) 123-4567" autoComplete="tel" />
      </div>
      <div className="lx-field lx-field-full">
        <label htmlFor="qf-service">Service needed</label>
        <select id="qf-service" name="service" required defaultValue="">
          <option value="" disabled>Choose a service</option>
          {services.map((service) => <option key={service} value={service}>{service}</option>)}
        </select>
      </div>
      <div className="lx-field lx-field-full">
        <label htmlFor="qf-message">Tell us about the job</label>
        <textarea id="qf-message" name="message" required maxLength={600} rows={4} placeholder="What do you need done, and when works for you?" />
      </div>
      <button className="site-btn accent lx-btn lx-btn-accent lx-form-submit" type="submit">
        <span>Request my free quote</span>
        <span className="lx-btn-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </button>
      {error ? <p className="lx-form-error">{error}</p> : null}
    </form>
  );
}
