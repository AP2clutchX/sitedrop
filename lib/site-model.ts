import { copyFor, nicheLabel } from "./niches";
import { formatRating, placeLabel } from "./format";
import { parseServices } from "./leads";
import { nichePhotos } from "./photos";
import type { Lead } from "./types";
import { formatPrice } from "./pricing";

export type SiteModel = {
  slug: string;
  name: string;
  niche: string;
  nicheLabel: string;
  city: string;
  state: string;
  place: string;
  phone: string;
  email: string | null;
  address: string;
  hours: string;
  rating: string | null;
  reviewCount: number | null;
  tagline: string;
  kicker: string;
  headline: string;
  about: string;
  cta: string;
  accent: string | null;
  services: { title: string; detail: string; price: string }[];
  tiers: { name: string; price: string; blurb: string; items: string[] }[];
  faqs: { q: string; a: string }[];
  hero: string;
  gallery: string[];
  priceLabel: string;
};

const ACCENTS: Record<string, string> = {
  "auto-detailing": "#7EE0D2",
  "pressure-washing": "#1C7C8C",
  handyman: "#3E5C45",
  landscaping: "#3F6B3A",
  barbershop: "#C6A15B",
  "mobile-mechanic": "#E0A126",
  general: "#C4512C",
};

export function defaultAccent(niche: string): string {
  return ACCENTS[niche] ?? ACCENTS.general;
}

export function buildSiteModel(lead: Lead): SiteModel {
  const copy = copyFor(lead.niche);
  const customServices = parseServices(lead);
  const services = customServices
    ? customServices.map((title) => ({
        title,
        detail: `Ask ${lead.name} about ${title.toLowerCase()} for your property or vehicle.`,
        price: "Call",
      }))
    : copy.services;
  const rating = formatRating(lead.rating);
  const photos = nichePhotos(lead.niche);
  return {
    slug: lead.slug,
    priceLabel: formatPrice(lead.price_cents),
    name: lead.name,
    niche: lead.niche,
    nicheLabel: nicheLabel(lead.niche),
    city: lead.city,
    state: lead.state,
    place: placeLabel(lead.city, lead.state),
    phone: lead.phone,
    email: lead.email,
    address: lead.address,
    hours: lead.hours,
    rating,
    reviewCount: lead.review_count,
    tagline: lead.tagline?.trim() || copy.subhead(lead.name, lead.city, lead.state),
    kicker: copy.kicker,
    headline: copy.headline(lead.city),
    about: copy.about(lead.name, lead.city, lead.state),
    cta: copy.cta,
    accent: lead.accent_color,
    services,
    tiers: copy.tiers,
    faqs: copy.faqs.map((faq) => ({ q: faq.q, a: faq.a(lead.name, lead.city) })),
    hero: photos.hero,
    gallery: photos.gallery,
  };
}
