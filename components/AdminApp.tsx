"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { LEAD_STATUSES, NICHES, nicheLabel } from "@/lib/niches";
import { smsHref, telHref } from "@/lib/format";
import { previewUrlFor } from "@/lib/public-url";
import { dmScript, emailScript, smsScript } from "@/lib/scripts";
import { formatPrice, priceDollars } from "@/lib/pricing";
import { US_STATES } from "@/lib/states";

type LeadRow = {
  id: number;
  slug: string;
  name: string;
  niche: string;
  city: string;
  state: string;
  phone: string;
  rating: string | number | null;
  review_count: number | null;
  status: string;
  price_cents?: number | null;
  previewUrl: string;
  sms: string;
  dm: string;
  email: string;
};

function withLiveOrigin(lead: LeadRow, origin: string): LeadRow {
  const previewUrl = previewUrlFor(origin, lead.slug);
  return {
    ...lead,
    previewUrl,
    sms: smsScript({ name: lead.name, previewUrl, price: formatPrice(lead.price_cents) }),
    dm: dmScript({ name: lead.name, city: lead.city, state: lead.state, previewUrl, price: formatPrice(lead.price_cents) }),
    email: emailScript({ name: lead.name, city: lead.city, state: lead.state, previewUrl, price: formatPrice(lead.price_cents) }),
  };
}


function PriceEditor({ lead, onSaved }: { lead: LeadRow; onSaved: (id: number, priceCents: number) => void }) {
  const saved = String(priceDollars(lead.price_cents));
  const [value, setValue] = useState(saved);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");
  useEffect(() => { setValue(saved); }, [saved]);

  async function save() {
    setState("saving");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/leads/${lead.id}/price`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ price: value }),
      });
      const data = (await response.json()) as { priceCents?: number; error?: string };
      if (!response.ok || !data.priceCents) throw new Error(data.error || "Could not save price.");
      onSaved(lead.id, data.priceCents);
      setState("saved");
      setMessage(`Saved $${Math.round(data.priceCents / 100)}`);
      window.setTimeout(() => setState("idle"), 2500);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Could not save price.");
    }
  }

  return (
    <div className="price-editor">
      <label className="price-editor-field">
        <span>$</span>
        <input
          inputMode="numeric"
          aria-label={`Price for ${lead.name}`}
          value={value}
          onChange={(event) => { setValue(event.target.value.replace(/[^0-9]/g, "")); setState("idle"); setMessage(""); }}
          onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void save(); } }}
        />
      </label>
      <button type="button" onClick={() => void save()} disabled={state === "saving" || value === saved}>
        {state === "saving" ? "Saving…" : "Save"}
      </button>
      {message ? <span className={state === "error" ? "price-editor-msg price-editor-error" : "price-editor-msg"}>{message}</span> : null}
    </div>
  );
}

type OrderRow = {
  id: number;
  business_name: string | null;
  slug: string | null;
  stripe_session_id: string;
  payment_status: string;
  preferred_domain: string | null;
  owner_email: string | null;
  paid_at: string | null;
};

export function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<"leads" | "orders">("leads");
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [city, setCity] = useState("");
  const [niche, setNiche] = useState("");
  const [status, setStatus] = useState("");
  const [state, setState] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [notice, setNotice] = useState("");
  const [alertsOn, setAlertsOn] = useState(false);
  const seenOrders = useRef<Set<number>>(new Set());
  const primed = useRef(false);

  async function loadLeads() {
    const response = await fetch("/api/admin/leads");
    if (response.status === 401) {
      setAuthed(false);
      return;
    }
    const data = (await response.json()) as { leads: LeadRow[] };
    const origin = window.location.origin;
    setLeads(data.leads.map((lead) => withLiveOrigin(lead, origin)));
    setAuthed(true);
  }

  async function loadOrders(announce: boolean) {
    const response = await fetch("/api/admin/orders");
    if (!response.ok) return;
    const data = (await response.json()) as { orders: OrderRow[] };
    if (announce && primed.current && alertsOn) {
      const fresh = data.orders.filter((order) => !seenOrders.current.has(order.id));
      if (fresh.length) {
        chime();
        if (Notification.permission === "granted") {
          new Notification("SiteDrop order paid", {
            body: `${fresh[0].business_name ?? "A business"} paid $249.`,
          });
        }
      }
    }
    seenOrders.current = new Set(data.orders.map((order) => order.id));
    primed.current = true;
    setOrders(data.orders);
  }

  useEffect(() => {
    // Initial session check only.
    fetch("/api/admin/session").then((response) => {
      if (response.ok) {
        setAuthed(true);
        void loadLeads();
        void loadOrders(false);
      } else {
        setAuthed(false);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!authed) return;
    const timer = window.setInterval(() => {
      void loadOrders(true);
    }, 30000);
    return () => window.clearInterval(timer);
    // Polling should restart when auth or the alert toggle changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed, alertsOn]);

  const cities = useMemo(() => Array.from(new Set(leads.map((lead) => lead.city))).sort(), [leads]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const lead of leads) map.set(lead.state, (map.get(lead.state) ?? 0) + 1);
    return map;
  }, [leads]);

  const filtered = leads.filter((lead) => {
    if (city && lead.city !== city) return false;
    if (niche && lead.niche !== niche) return false;
    if (status && lead.status !== status) return false;
    if (state && lead.state !== state) return false;
    return true;
  });

  async function login(event: FormEvent) {
    event.preventDefault();
    setLoginError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setLoginError(data.error || "Incorrect password.");
      return;
    }
    setAuthed(true);
    await loadLeads();
    await loadOrders(false);
  }

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    setNotice("Copied.");
  }

  async function updateStatus(id: number, next: string) {
    await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setLeads((current) => current.map((lead) => (lead.id === id ? { ...lead, status: next } : lead)));
  }

  function onPriceSaved(id: number, priceCents: number) {
    setLeads((current) => current.map((lead) => (lead.id === id ? withLiveOrigin({ ...lead, price_cents: priceCents }, window.location.origin) : lead)));
  }

  async function toggleAlerts() {
    const next = !alertsOn;
    if (next) {
      if (!("Notification" in window)) {
        setNotice("This browser does not support notifications. The chime can still play.");
        setAlertsOn(true);
        return;
      }
      const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (permission !== "granted") {
        setNotice("Notifications are blocked in this browser. The chime can still play.");
      }
    }
    setAlertsOn(next);
  }

  if (authed === null) return <div className="admin-shell"><div className="sd-wrap sd-section">Loading admin…</div></div>;

  if (!authed) {
    return (
      <div className="admin-shell">
        <div className="sd-wrap sd-section">
          <p className="sd-kicker">SiteDrop owner hub</p>
          <h1 className="claim-title">Outreach login</h1>
          <form className="stack" style={{ maxWidth: 420, marginTop: 18 }} onSubmit={login}>
            <input className="admin-input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Admin password" />
            <button className="sd-btn" type="submit">Open lead hub</button>
            {loginError ? <p>{loginError}</p> : null}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <div className="sd-wrap">
        <div className="admin-top">
          <div>
            <p className="sd-kicker">Owner hub</p>
            <h1 className="claim-title" style={{ fontSize: 42 }}>Leads & orders</h1>
          </div>
          <div className="sd-actions">
            <button className="sd-btn secondary" type="button" onClick={() => setTab("leads")}>Pipeline</button>
            <button className="sd-btn secondary" type="button" onClick={() => setTab("orders")}>Orders</button>
            <button className="sd-btn" type="button" onClick={() => setShowAdd(true)}>+ Add Business in 10 Seconds</button>
            <button className="sd-btn signal" type="button" onClick={() => setShowImport(true)}>Bulk JSON/CSV Import</button>
          </div>
        </div>

        {tab === "leads" ? (
          <>
            <section className="admin-card" style={{ marginBottom: 14 }}>
              <p className="sd-kicker">50-state coverage</p>
              <h2 className="claim-title" style={{ fontSize: 32, marginBottom: 12 }}>Lead counts, AL–WY</h2>
              <div className="state-grid">
                {US_STATES.map(([code]) => (
                  <button
                    key={code}
                    type="button"
                    className={state === code ? "active" : ""}
                    onClick={() => setState(state === code ? "" : code)}
                  >
                    {code}
                    <small>{counts.get(code) ?? 0}</small>
                  </button>
                ))}
              </div>
            </section>

            <div className="sd-actions" style={{ marginBottom: 12 }}>
              <select className="admin-input admin-filter" value={city} onChange={(event) => setCity(event.target.value)}>
                <option value="">All cities</option>
                {cities.map((item) => <option key={item}>{item}</option>)}
              </select>
              <select className="admin-input admin-filter" value={niche} onChange={(event) => setNiche(event.target.value)}>
                <option value="">All niches</option>
                {NICHES.map((item) => <option key={item} value={item}>{nicheLabel(item)}</option>)}
              </select>
              <select className="admin-input admin-filter" value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">All statuses</option>
                {LEAD_STATUSES.map((item) => <option key={item}>{item}</option>)}
              </select>
              <select className="admin-input admin-filter" value={state} onChange={(event) => setState(event.target.value)}>
                <option value="">All states</option>
                {US_STATES.map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
              </select>
              <span className="sd-muted">{filtered.length} leads</span>
            </div>

            <div className="admin-cards">
              {filtered.map((lead) => (
                <article className="admin-card" key={`card-${lead.id}`}>
                  <strong>{lead.name}</strong>
                  <p className="sd-muted">{nicheLabel(lead.niche)} · {lead.city}, {lead.state}</p>
                  <p>{lead.rating ? `${Number(lead.rating).toFixed(1)}★ (${lead.review_count ?? 0})` : "No rating yet"}</p>
                  <p><a href={telHref(lead.phone)}>{lead.phone}</a></p>
                  <div className="admin-actions">
                    <a href={smsHref(lead.phone, lead.sms)}>Text</a>
                    <button type="button" onClick={() => copy(lead.sms)}>Copy Script</button>
                    <button type="button" onClick={() => copy(lead.dm)}>Copy DM</button>
                    <button type="button" onClick={() => copy(lead.email)}>Copy email</button>
                    <button type="button" onClick={() => copy(lead.previewUrl)}>Copy link</button>
                    <a href={lead.previewUrl} target="_blank" rel="noreferrer">Open preview</a>
                  </div>
                  <PriceEditor lead={lead} onSaved={onPriceSaved} />
                  <select value={lead.status} onChange={(event) => updateStatus(lead.id, event.target.value)}>
                    {LEAD_STATUSES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </article>
              ))}
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Business</th>
                    <th>Niche</th>
                    <th>City</th>
                    <th>Rating</th>
                    <th>Phone</th>
                    <th>Outreach</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((lead) => (
                    <tr key={lead.id}>
                      <td><strong>{lead.name}</strong><br /><span className="sd-muted">{lead.state}</span></td>
                      <td>{nicheLabel(lead.niche)}</td>
                      <td>{lead.city}</td>
                      <td>{lead.rating ? `${Number(lead.rating).toFixed(1)}★ (${lead.review_count ?? 0})` : "—"}</td>
                      <td><a href={telHref(lead.phone)}>{lead.phone}</a></td>
                      <td>
                        <div className="admin-actions">
                          <a href={smsHref(lead.phone, lead.sms)}>Text</a>
                          <button type="button" onClick={() => copy(lead.sms)}>Copy Script</button>
                          <button type="button" onClick={() => copy(lead.dm)}>Copy DM</button>
                          <button type="button" onClick={() => copy(lead.email)}>Copy email</button>
                          <button type="button" onClick={() => copy(lead.previewUrl)}>Copy link</button>
                          <a href={lead.previewUrl} target="_blank" rel="noreferrer">Open preview</a>
                        </div>
                      </td>
                      <td>
                        <PriceEditor lead={lead} onSaved={onPriceSaved} />
                      </td>
                      <td>
                        <select value={lead.status} onChange={(event) => updateStatus(lead.id, event.target.value)}>
                          {LEAD_STATUSES.map((item) => <option key={item}>{item}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <section className="admin-card">
            <div className="admin-top">
              <div>
                <p className="sd-kicker">Paid $249 orders</p>
                <h2 className="claim-title" style={{ fontSize: 32 }}>Delivery is automatic</h2>
              </div>
              <button className="sd-btn secondary" type="button" onClick={toggleAlerts}>
                {alertsOn ? "Browser alerts on" : "Enable browser alerts"}
              </button>
            </div>
            <p className="sd-muted">This tab checks for new paid orders every 30 seconds and can chime when one arrives.</p>
            <div className="admin-table-wrap" style={{ marginTop: 12 }}>
              <table className="admin-table">
                <thead>
                  <tr><th>Business</th><th>Site</th><th>Domain</th><th>Email</th><th>Paid</th></tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.business_name ?? "—"}</td>
                      <td>{order.slug ? <a href={`/site/${order.slug}`}>/site/{order.slug}</a> : "Needs details"}</td>
                      <td>{order.preferred_domain ?? "—"}</td>
                      <td>{order.owner_email ?? "—"}</td>
                      <td>{order.paid_at ? new Date(order.paid_at).toLocaleString() : "Paid"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {notice ? <p className="sd-muted">{notice}</p> : null}
      </div>

      {showAdd ? <AddModal onClose={() => setShowAdd(false)} onCreated={loadLeads} /> : null}
      {showImport ? <ImportModal onClose={() => setShowImport(false)} onDone={async (message) => { setNotice(message); setShowImport(false); await loadLeads(); }} /> : null}
    </div>
  );
}

function AddModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => Promise<void> }) {
  const [result, setResult] = useState<{ previewUrl: string; sms: string; dm: string; email: string } | null>(null);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    const data = (await response.json()) as {
      previewUrl?: string;
      sms?: string;
      dm?: string;
      email?: string;
      error?: string;
      lead?: { slug: string; name: string; city: string; state: string; rating: string | number | null };
    };
    if (!response.ok || !data.lead) {
      setError(data.error || "Could not save.");
      return;
    }
    const previewUrl = previewUrlFor(window.location.origin, data.lead.slug);
    setResult({
      previewUrl,
      sms: smsScript({ name: data.lead.name, previewUrl }),
      dm: dmScript({ name: data.lead.name, city: data.lead.city, state: data.lead.state, previewUrl }),
      email: emailScript({ name: data.lead.name, city: data.lead.city, state: data.lead.state, previewUrl }),
    });
    await onCreated();
  }

  return (
    <div className="modal-backdrop">
      <div className="modal stack">
        <h2 className="claim-title" style={{ fontSize: 32 }}>Add business</h2>
        {result ? (
          <>
            <p>Live preview: <a href={result.previewUrl}>{result.previewUrl}</a></p>
            <textarea className="admin-input" readOnly rows={4} value={result.sms} />
            <textarea className="admin-input" readOnly rows={4} value={result.dm} />
            <textarea className="admin-input" readOnly rows={6} value={result.email} />
            <button className="sd-btn" type="button" onClick={onClose}>Done</button>
          </>
        ) : (
          <form className="editor-grid" onSubmit={submit}>
            <input className="admin-input" name="name" required placeholder="Business name" />
            <select className="admin-input" name="niche" defaultValue="general">
              {NICHES.map((niche) => <option key={niche} value={niche}>{nicheLabel(niche)}</option>)}
            </select>
            <input className="admin-input" name="city" required placeholder="City" />
            <select className="admin-input" name="state" required defaultValue="">
              <option value="" disabled>State</option>
              {US_STATES.map(([code]) => <option key={code} value={code}>{code}</option>)}
            </select>
            <input className="admin-input" name="phone" required placeholder="Phone" />
            <input className="admin-input" name="address" placeholder="Address" />
            <input className="admin-input" name="rating" placeholder="Rating" />
            <input className="admin-input" name="review_count" placeholder="Review count" />
            <input className="admin-input" name="hours" placeholder="Hours" />
            {error ? <p>{error}</p> : null}
            <div className="sd-actions">
              <button className="sd-btn" type="submit">Save and generate preview</button>
              <button className="sd-btn secondary" type="button" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function ImportModal({ onClose, onDone }: { onClose: () => void; onDone: (message: string) => Promise<void> }) {
  const [payload, setPayload] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ payload }),
    });
    const data = (await response.json()) as { created?: number; skipped?: number; error?: string };
    if (!response.ok) {
      setError(data.error || "Import failed.");
      return;
    }
    await onDone(`Imported ${data.created ?? 0}. Skipped ${data.skipped ?? 0}.`);
  }

  return (
    <div className="modal-backdrop">
      <div className="modal stack">
        <h2 className="claim-title" style={{ fontSize: 32 }}>Bulk import</h2>
        <p className="sd-muted">Paste a JSON array or CSV with name, niche, city, state, phone, and optional address, rating, review_count, hours.</p>
        <form className="stack" onSubmit={submit}>
          <textarea className="admin-input" rows={10} value={payload} onChange={(event) => setPayload(event.target.value)} />
          <input type="file" accept=".json,.csv,text/csv,application/json" onChange={async (event) => {
            const file = event.target.files?.[0];
            if (file) setPayload(await file.text());
          }} />
          {error ? <p>{error}</p> : null}
          <div className="sd-actions">
            <button className="sd-btn" type="submit">Import leads</button>
            <button className="sd-btn secondary" type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function chime() {
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = 880;
  gain.gain.value = 0.04;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.18);
}
