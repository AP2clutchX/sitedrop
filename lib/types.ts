export type Lead = {
  id: number;
  slug: string;
  name: string;
  niche: string;
  city: string;
  state: string;
  phone: string;
  address: string;
  rating: string | number | null;
  review_count: number | null;
  hours: string;
  status: string;
  tagline: string | null;
  email: string | null;
  accent_color: string | null;
  services: string | null;
  published: boolean;
  source: string;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: number;
  lead_id: number | null;
  slug: string | null;
  business_name: string | null;
  stripe_session_id: string;
  amount_cents: number;
  status: string;
  payment_status: string;
  preferred_domain: string | null;
  owner_email: string | null;
  notes: string | null;
  created_at: string;
  paid_at: string | null;
  delivered_at: string | null;
};
