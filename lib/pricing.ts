export const DEFAULT_PRICE_CENTS = 24900;
export const MIN_PRICE_DOLLARS = 49;
export const MAX_PRICE_DOLLARS = 2000;

export function effectivePriceCents(priceCents: number | string | null | undefined): number {
  const value = priceCents == null ? NaN : Number(priceCents);
  if (!Number.isFinite(value) || value <= 0) return DEFAULT_PRICE_CENTS;
  return Math.round(value);
}

export function priceDollars(priceCents: number | string | null | undefined): number {
  return Math.round(effectivePriceCents(priceCents) / 100);
}

export function formatPrice(priceCents: number | string | null | undefined): string {
  const cents = effectivePriceCents(priceCents);
  return cents % 100 === 0 ? "$" + cents / 100 : "$" + (cents / 100).toFixed(2);
}

/** Parse an admin-entered dollar amount. Returns cents, or an error message. */
export function parsePriceDollars(input: unknown): { cents: number } | { error: string } {
  const raw = typeof input === "number" ? String(input) : String(input ?? "").trim().replace(/^\$/, "").replace(/,/g, "");
  if (!/^\d+$/.test(raw)) return { error: "Enter a whole dollar amount, like 199." };
  const dollars = Number(raw);
  if (dollars < MIN_PRICE_DOLLARS || dollars > MAX_PRICE_DOLLARS) {
    return { error: "Price must be between $" + MIN_PRICE_DOLLARS + " and $" + MAX_PRICE_DOLLARS.toLocaleString("en-US") + "." };
  }
  return { cents: dollars * 100 };
}
