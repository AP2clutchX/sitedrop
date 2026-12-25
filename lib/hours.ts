export type LiveHoursStatus = {
  open: boolean;
  label: string;
  shortLabel: string;
};

const STATE_TZ: Record<string, string> = {
  AL: "America/Chicago", AK: "America/Anchorage", AZ: "America/Phoenix", AR: "America/Chicago",
  CA: "America/Los_Angeles", CO: "America/Denver", CT: "America/New_York", DE: "America/New_York",
  DC: "America/New_York", FL: "America/New_York", GA: "America/New_York", HI: "Pacific/Honolulu",
  ID: "America/Denver", IL: "America/Chicago", IN: "America/Indiana/Indianapolis", IA: "America/Chicago",
  KS: "America/Chicago", KY: "America/New_York", LA: "America/Chicago", ME: "America/New_York",
  MD: "America/New_York", MA: "America/New_York", MI: "America/Detroit", MN: "America/Chicago",
  MS: "America/Chicago", MO: "America/Chicago", MT: "America/Denver", NE: "America/Chicago",
  NV: "America/Los_Angeles", NH: "America/New_York", NJ: "America/New_York", NM: "America/Denver",
  NY: "America/New_York", NC: "America/New_York", ND: "America/Chicago", OH: "America/New_York",
  OK: "America/Chicago", OR: "America/Los_Angeles", PA: "America/New_York", RI: "America/New_York",
  SC: "America/New_York", SD: "America/Chicago", TN: "America/Chicago", TX: "America/Chicago",
  UT: "America/Denver", VT: "America/New_York", VA: "America/New_York", WA: "America/Los_Angeles",
  WV: "America/New_York", WI: "America/Chicago", WY: "America/Denver",
};

const DAY_INDEX: Record<string, number> = {
  sun: 0, sunday: 0,
  mon: 1, monday: 1,
  tue: 2, tues: 2, tuesday: 2,
  wed: 3, wednesday: 3,
  thu: 4, thur: 4, thurs: 4, thursday: 4,
  fri: 5, friday: 5,
  sat: 6, saturday: 6,
};

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Interval = { start: number; end: number }; // minutes from midnight; end may be > 1440 for overnight

function parseTimeToken(raw: string): number | null {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(raw.trim());
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = m[2] ? parseInt(m[2], 10) : 0;
  const ap = m[3].toLowerCase();
  if (h < 1 || h > 12 || min < 0 || min > 59) return null;
  if (ap === "am") {
    if (h === 12) h = 0;
  } else {
    if (h !== 12) h += 12;
  }
  return h * 60 + min;
}

function formatClock(minutes: number): string {
  const norm = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const min = norm % 60;
  const ap = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return min === 0 ? `${h12} ${ap}` : `${h12}:${String(min).padStart(2, "0")} ${ap}`;
}

function parseDays(raw: string): number[] | null {
  const s = raw.trim().toLowerCase();
  if (s === "daily" || s === "every day" || s === "7 days") return [0, 1, 2, 3, 4, 5, 6];
  const range = s.split(/[–—-]/).map((p) => p.trim()).filter(Boolean);
  if (range.length === 1) {
    const idx = DAY_INDEX[range[0]];
    return idx === undefined ? null : [idx];
  }
  if (range.length === 2) {
    const a = DAY_INDEX[range[0]];
    const b = DAY_INDEX[range[1]];
    if (a === undefined || b === undefined) return null;
    const out: number[] = [];
    let cur = a;
    for (let i = 0; i < 7; i++) {
      out.push(cur);
      if (cur === b) break;
      cur = (cur + 1) % 7;
    }
    return out;
  }
  return null;
}

function parseSchedule(hours: string): Map<number, Interval[]> | null {
  const map = new Map<number, Interval[]>();
  const parts = hours.split(/[,;]/).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return null;

  for (const part of parts) {
    const m = /^([a-zA-Z]+(?:\s*[–—-]\s*[a-zA-Z]+)?)\s+(\d{1,2}(?::\d{2})?\s*[ap]m)\s*[–—-]\s*(\d{1,2}(?::\d{2})?\s*[ap]m)$/i.exec(part);
    if (!m) return null;
    const days = parseDays(m[1]);
    const start = parseTimeToken(m[2]);
    const endRaw = parseTimeToken(m[3]);
    if (!days || start === null || endRaw === null) return null;
    const end = endRaw <= start ? endRaw + 1440 : endRaw;
    for (const d of days) {
      const list = map.get(d) ?? [];
      list.push({ start, end });
      map.set(d, list);
    }
  }
  return map.size > 0 ? map : null;
}

function localNow(state: string, now: Date): { day: number; minutes: number } | null {
  const tz = STATE_TZ[state.trim().toUpperCase()] ?? "America/Chicago";
  try {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = fmt.formatToParts(now);
    const wd = parts.find((p) => p.type === "weekday")?.value.toLowerCase().slice(0, 3) ?? "";
    const hh = parseInt(parts.find((p) => p.type === "hour")?.value ?? "0", 10);
    const mm = parseInt(parts.find((p) => p.type === "minute")?.value ?? "0", 10);
    const day = DAY_INDEX[wd];
    if (day === undefined) return null;
    const hNorm = hh === 24 ? 0 : hh;
    return { day, minutes: hNorm * 60 + mm };
  } catch {
    return null;
  }
}

export function getLiveHoursStatus(hours: string, state: string, now = new Date()): LiveHoursStatus | null {
  const clean = hours.trim();
  if (!clean) return null;
  if (/open\s*24\s*hours|24\/7/i.test(clean)) {
    return { open: true, label: "Open 24 hours", shortLabel: "Open 24h" };
  }
  const schedule = parseSchedule(clean);
  if (!schedule) return null;
  const current = localNow(state, now);
  if (!current) return null;

  const { day, minutes } = current;
  const prevDay = (day + 6) % 7;

  // Check if still inside yesterday's overnight shift
  for (const iv of schedule.get(prevDay) ?? []) {
    if (iv.end > 1440 && minutes < iv.end - 1440) {
      return {
        open: true,
        label: `Open now · Closes at ${formatClock(iv.end)}`,
        shortLabel: "Open now",
      };
    }
  }

  // Check today's intervals
  const todayList = (schedule.get(day) ?? []).slice().sort((a, b) => a.start - b.start);
  for (const iv of todayList) {
    if (minutes >= iv.start && minutes < iv.end) {
      return {
        open: true,
        label: `Open now · Closes at ${formatClock(iv.end)}`,
        shortLabel: "Open now",
      };
    }
  }

  // Closed: find next opening today or in upcoming days
  const laterToday = todayList.find((iv) => iv.start > minutes);
  if (laterToday) {
    return {
      open: false,
      label: `Closed · Opens at ${formatClock(laterToday.start)}`,
      shortLabel: `Opens ${formatClock(laterToday.start)}`,
    };
  }

  for (let offset = 1; offset <= 7; offset++) {
    const nextDay = (day + offset) % 7;
    const list = (schedule.get(nextDay) ?? []).slice().sort((a, b) => a.start - b.start);
    if (list.length > 0) {
      const prefix = offset === 1 ? "tomorrow" : DAY_NAMES[nextDay];
      return {
        open: false,
        label: `Closed · Opens ${prefix} ${formatClock(list[0].start)}`,
        shortLabel: `Opens ${prefix}`,
      };
    }
  }

  return null;
}
