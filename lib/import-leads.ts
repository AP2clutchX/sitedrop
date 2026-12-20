import { createLead, type LeadInput } from "./leads";
import { isNiche } from "./niches";
import { isStateCode } from "./states";

export type ImportResult = { created: number; skipped: number; errors: string[] };

export function parseImportPayload(raw: string): LeadInput[] {
  const text = raw.trim();
  if (!text) throw new Error("Paste JSON or CSV first.");
  if (text.startsWith("[") || text.startsWith("{")) {
    const parsed = JSON.parse(text) as unknown;
    const rows = Array.isArray(parsed) ? parsed : [parsed];
    return rows.map((row, index) => normalizeRow(row as Record<string, unknown>, index + 1));
  }
  return parseCsv(text).map((row, index) => normalizeRow(row, index + 1));
}

export async function importLeads(rows: LeadInput[]): Promise<ImportResult> {
  if (rows.length > 250) throw new Error("Import is limited to 250 businesses at a time.");
  const result: ImportResult = { created: 0, skipped: 0, errors: [] };
  for (const [index, row] of rows.entries()) {
    try {
      await createLead({ ...row, source: "import" });
      result.created += 1;
    } catch (error) {
      result.skipped += 1;
      result.errors.push(`Row ${index + 1}: ${error instanceof Error ? error.message : "Could not import"}`);
    }
  }
  return result;
}

function normalizeRow(row: Record<string, unknown>, line: number): LeadInput {
  const name = String(row.name ?? row.business_name ?? "").trim();
  const nicheRaw = String(row.niche ?? "general").trim().toLowerCase().replace(/\s+/g, "-");
  const niche = isNiche(nicheRaw) ? nicheRaw : "general";
  const city = String(row.city ?? "").trim();
  const state = String(row.state ?? "").trim().toUpperCase();
  const phone = String(row.phone ?? "").trim();
  if (!name || !city || !isStateCode(state) || phone.replace(/\D/g, "").length < 10) {
    throw new Error(`Row ${line} needs name, city, 2-letter state, and phone.`);
  }
  const ratingValue = row.rating === undefined || row.rating === "" ? null : Number(row.rating);
  const reviewsValue = row.review_count === undefined && row.reviews === undefined
    ? null
    : Number(row.review_count ?? row.reviews);
  return {
    name,
    niche,
    city,
    state,
    phone,
    address: String(row.address ?? "").trim() || undefined,
    rating: ratingValue !== null && Number.isFinite(ratingValue) ? ratingValue : null,
    review_count: reviewsValue !== null && Number.isFinite(reviewsValue) ? reviewsValue : null,
    hours: String(row.hours ?? "").trim() || undefined,
  };
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) throw new Error("CSV needs a header row and at least one business.");
  const headers = splitCsvLine(lines[0]).map((header) => header.trim().toLowerCase().replace(/\s+/g, "_"));
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = cells[index] ?? "";
    });
    return row;
  });
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}
