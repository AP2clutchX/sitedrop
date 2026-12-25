"use client";

import { useEffect, useState, type FormEvent } from "react";

const TIMING_OPTIONS = ["ASAP / Today", "This week", "Flexible"];

export function QuoteForm({
  slug,
  services,
  ctaLabel,
  niche,
}: {
  slug: string;
  services: string[];
  ctaLabel?: string;
  niche?: string;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [service, setService] = useState(services[0] ?? "");
  const [timing, setTiming] = useState(TIMING_OPTIONS[1]);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isBarber = niche === "barbershop";

  useEffect(() => {
    const onSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ service?: string }>).detail;
      if (detail?.service) {
        setService(detail.service);
        setSent(false);
        setStep(1);
        setError("");
      }
    };
    window.addEventListener("sitedrop:select-service", onSelect as EventListener);
    return () => window.removeEventListener("sitedrop:select-service", onSelect as EventListener);
  }, []);

  function goStep2() {
    if (!service.trim()) {
      setError("Pick a service to continue.");
      return;
    }
    setError("");
    setStep(2);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1) {
      goStep2();
      return;
    }
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const note = message.trim() || `Interested in ${service} (${timing}).`;
    if (cleanName.length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 10) {
      setError("Please enter a 10-digit phone number.");
      return;
    }
    setBusy(true);
    setError("");
    const composedMessage = message.trim()
      ? `[${timing}] ${message.trim()}`
      : note;

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug,
          name: cleanName,
          phone: cleanPhone,
          service,
          message: composedMessage.slice(0, 600),
          company,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Please complete every field.");
        setBusy(false);
        return;
      }
      setSent(true);
    } catch {
      setError("Could not send right now. Please call directly.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="quote-done lx-form-done" role="status">
        <span className="lx-form-done-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </span>
        <p className="sd-kicker">Request received</p>
        <h3>{isBarber ? "Thanks. Your chair request is in." : "Thanks. Your quote request is in."}</h3>
        <p>
          Selected: <strong>{service}</strong> ({timing}). The business can follow up by phone with timing and next steps.
        </p>
        <button
          type="button"
          className="lx-form-reset"
          onClick={() => {
            setSent(false);
            setStep(1);
            setMessage("");
          }}
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form className="quote-form lx-form lx-form-v3" onSubmit={onSubmit}>
      <input
        name="company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ display: "none" }}
      />

      <div className="lx-form-steps" aria-label="Request progress">
        <button
          type="button"
          className={`lx-step-pill${step === 1 ? " is-active" : " is-done"}`}
          onClick={() => setStep(1)}
        >
          <span>1</span> {isBarber ? "Choose service" : "Project details"}
        </button>
        <span className="lx-step-line" aria-hidden="true" />
        <button
          type="button"
          className={`lx-step-pill${step === 2 ? " is-active" : ""}`}
          onClick={goStep2}
        >
          <span>2</span> Your contact
        </button>
      </div>

      {step === 1 ? (
        <div className="lx-form-pane">
          <div className="lx-field lx-field-full">
            <label>{isBarber ? "What are you coming in for?" : "Choose a service"}</label>
            <div className="lx-service-picks" role="radiogroup" aria-label="Service">
              {services.map((item) => {
                const selected = service === item;
                return (
                  <button
                    type="button"
                    key={item}
                    role="radio"
                    aria-checked={selected}
                    className={`lx-pick${selected ? " is-selected" : ""}`}
                    onClick={() => {
                      setService(item);
                      setError("");
                    }}
                  >
                    <span className="lx-pick-dot" aria-hidden="true" />
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lx-field lx-field-full">
            <label>Preferred timing</label>
            <div className="lx-timing-picks" role="radiogroup" aria-label="Preferred timing">
              {TIMING_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt}
                  role="radio"
                  aria-checked={timing === opt}
                  className={`lx-timing-btn${timing === opt ? " is-selected" : ""}`}
                  onClick={() => setTiming(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="lx-field lx-field-full">
            <label htmlFor="qf-message">{isBarber ? "Notes (optional)" : "Quick details (optional)"}</label>
            <textarea
              id="qf-message"
              name="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={540}
              rows={3}
              placeholder={
                isBarber
                  ? "Preferred day, time window, or style notes..."
                  : "Tell us a bit about the job, vehicle, or property..."
              }
            />
          </div>

          <button type="button" className="site-btn accent lx-btn lx-btn-accent lx-form-submit" onClick={goStep2}>
            <span>Continue to contact info</span>
            <span className="lx-btn-ico" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </button>
        </div>
      ) : (
        <div className="lx-form-pane">
          <div className="lx-form-summary">
            <div>
              <small>Selected</small>
              <strong>{service} · {timing}</strong>
            </div>
            <button type="button" className="lx-summary-edit" onClick={() => setStep(1)}>
              Edit
            </button>
          </div>

          <div className="lx-form-row">
            <div className="lx-field">
              <label htmlFor="qf-name">Your name</label>
              <input
                id="qf-name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={80}
                placeholder="Jane Smith"
                autoComplete="name"
              />
            </div>
            <div className="lx-field">
              <label htmlFor="qf-phone">Phone number</label>
              <input
                id="qf-phone"
                name="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                maxLength={32}
                placeholder="(555) 123-4567"
                autoComplete="tel"
              />
            </div>
          </div>

          <div className="lx-form-actions">
            <button type="button" className="lx-form-back" onClick={() => setStep(1)}>
              ← Back
            </button>
            <button className="site-btn accent lx-btn lx-btn-accent lx-form-submit" type="submit" disabled={busy}>
              <span>{busy ? "Sending..." : (ctaLabel || "Request my free quote")}</span>
              <span className="lx-btn-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      )}

      {error ? <p className="lx-form-error">{error}</p> : null}
    </form>
  );
}
