import { randomBytes } from "node:crypto";
import { sql } from "./db";
import { slugify } from "./format";
import { isNiche, isLeadStatus } from "./niches";
import { isStateCode } from "./states";
import type { Lead } from "./types";

const LEAD_COLUMNS = `id, slug, name, niche, city, state, phone, address, rating, review_count, hours, status, tagline, email, accent_color, services, published, source, price_cents, show_sample_gallery, gallery_urls, created_at, updated_at`;

export async function listLeads(): Promise<Lead[]> {
  return sql<Lead>(`SELECT ${LEAD_COLUMNS} FROM leads ORDER BY state ASC, city ASC, name ASC`);
}

export async function getLeadBySlug(slug: string): Promise<Lead | null> {
  const rows = await sql<Lead>(`SELECT ${LEAD_COLUMNS} FROM leads WHERE slug = $1 LIMIT 1`, [slug]);
  return rows[0] ?? null;
}

export async function getLeadById(id: number): Promise<Lead | null> {
  const rows = await sql<Lead>(`SELECT ${LEAD_COLUMNS} FROM leads WHERE id = $1 LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || "local-business";
  for (let i = 0; i < 8; i += 1) {
    const slug = i === 0 ? base : `${base}-${randomBytes(2).toString("hex")}`;
    const existing = await getLeadBySlug(slug);
    if (!existing) return slug;
  }
  return `${base}-${randomBytes(4).toString("hex")}`;
}

export type LeadInput = {
  name: string;
  niche: string;
  city: string;
  state: string;
  phone: string;
  address?: string;
  rating?: number | null;
  review_count?: number | null;
  hours?: string;
  status?: string;
  source?: string;
};

export function validateLeadInput(input: LeadInput): string | null {
  const name = input.name?.trim() ?? "";
  const city = input.city?.trim() ?? "";
  const state = input.state?.trim().toUpperCase() ?? "";
  const phone = input.phone?.trim() ?? "";
  const niche = input.niche?.trim() ?? "";
  if (name.length < 2 || name.length > 90) return "Enter a business name.";
  if (!isNiche(niche)) return "Choose a valid niche.";
  if (city.length < 2 || city.length > 80) return "Enter a city.";
  if (!isStateCode(state)) return "Choose a valid US state.";
  if (phone.replace(/\D/g, "").length < 10) return "Enter a phone number with at least 10 digits.";
  if (input.rating != null && (input.rating < 0 || input.rating > 5)) return "Rating must be between 0 and 5.";
  if (input.review_count != null && (input.review_count < 0 || input.review_count > 100000)) {
    return "Review count looks invalid.";
  }
  if (input.status && !isLeadStatus(input.status)) return "Invalid status.";
  return null;
}

export async function createLead(input: LeadInput): Promise<Lead> {
  const error = validateLeadInput(input);
  if (error) throw new Error(error);
  const state = input.state.trim().toUpperCase();
  const city = input.city.trim();
  const slug = await uniqueSlug(input.name);
  const address = (input.address?.trim() || `${city}, ${state}`).slice(0, 180);
  const hours = (input.hours?.trim() || "Call for current hours").slice(0, 120);
  const rows = await sql<Lead>(
    `INSERT INTO leads (slug, name, niche, city, state, phone, address, rating, review_count, hours, status, source)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     RETURNING ${LEAD_COLUMNS}`,
    [
      slug,
      input.name.trim(),
      input.niche.trim(),
      city,
      state,
      input.phone.trim().slice(0, 32),
      address,
      input.rating ?? null,
      input.review_count ?? null,
      hours,
      input.status && isLeadStatus(input.status) ? input.status : "New",
      input.source ?? "admin",
    ],
  );
  return rows[0];
}

export async function updateLeadStatus(id: number, status: string): Promise<Lead | null> {
  if (!isLeadStatus(status)) throw new Error("Invalid status.");
  const rows = await sql<Lead>(
    `UPDATE leads SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING ${LEAD_COLUMNS}`,
    [id, status],
  );
  return rows[0] ?? null;
}

export type CustomizeInput = {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  services: string;
  accent_color: string;
  show_sample_gallery?: boolean;
  gallery_urls?: string;
};

export async function customizeLead(slug: string, input: CustomizeInput): Promise<Lead | null> {
  const name = input.name.trim();
  const phone = input.phone.trim();
  if (name.length < 2 || name.length > 90) throw new Error("Enter a business name.");
  if (phone.replace(/\D/g, "").length < 10) throw new Error("Enter a valid phone number.");
  const email = input.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email.");
  const accent = input.accent_color.trim();
  if (accent && !/^#[0-9a-fA-F]{6}$/.test(accent)) throw new Error("Accent color must be a hex value like #1F6F5B.");
  const galleryLines = (input.gallery_urls ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3);
  for (const line of galleryLines) {
    if (!/^https?:\/\/[^\s]+$/i.test(line) || line.length > 500) {
      throw new Error("Photo links must be full image URLs starting with https://");
    }
  }
  const galleryUrls = galleryLines.join("\n");
  const services = input.services
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8)
    .join("\n");
  const rows = await sql<Lead>(
    `UPDATE leads
     SET name = $2, tagline = $3, phone = $4, email = $5, address = $6, hours = $7, services = $8, accent_color = $9,
         show_sample_gallery = $10, gallery_urls = $11, updated_at = NOW()
     WHERE slug = $1
     RETURNING ${LEAD_COLUMNS}`,
    [
      slug,
      name,
      input.tagline.trim().slice(0, 160) || null,
      phone.slice(0, 32),
      email.slice(0, 120) || null,
      input.address.trim().slice(0, 180),
      input.hours.trim().slice(0, 120),
      services || null,
      accent || null,
      input.show_sample_gallery !== false,
      galleryUrls || null,
    ],
  );
  return rows[0] ?? null;
}

export async function updateLeadPrice(id: number, priceCents: number): Promise<Lead | null> {
  const rows = await sql<Lead>(
    `UPDATE leads SET price_cents = $2, updated_at = NOW() WHERE id = $1 RETURNING ${LEAD_COLUMNS}`,
    [id, priceCents],
  );
  return rows[0] ?? null;
}

export async function publishLead(slug: string): Promise<void> {
  await sql(
    `UPDATE leads SET published = TRUE, status = 'Delivered', updated_at = NOW() WHERE slug = $1`,
    [slug],
  );
}

export function parseServices(lead: Lead): string[] | null {
  if (!lead.services) return null;
  const lines = lead.services.split("\n").map((line) => line.trim()).filter(Boolean);
  return lines.length ? lines : null;
}
