const MANILA = "Asia/Manila";

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: MANILA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const hourFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: MANILA,
  hour: "2-digit",
  hourCycle: "h23",
});

/** The Asia/Manila calendar day of an instant, as "YYYY-MM-DD". */
export function manilaDate(instant: Date): string {
  return dayFormatter.format(instant);
}

/** The Asia/Manila hour (0-23) of an ISO timestamp. */
export function manilaHour(iso: string): number {
  return Number(hourFormatter.format(new Date(iso)));
}

/** Calendar arithmetic on "YYYY-MM-DD" strings (no time zone involved). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Milliseconds from `now` until the next midnight in Asia/Manila. */
export function msUntilNextManilaMidnight(now: Date): number {
  const nextDay = addDays(manilaDate(now), 1);
  // Manila is a fixed UTC+8 today (no daylight saving).
  return Date.parse(`${nextDay}T00:00:00+08:00`) - now.getTime();
}

export function formatDateLabel(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatMonthLabel(ym: string): string {
  return new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** First and last calendar day ("YYYY-MM-DD") of a "YYYY-MM" month. */
export function monthBounds(ym: string): { start: string; end: string } {
  const [y, m] = ym.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  return { start: `${ym}-01`, end: last };
}

/** Previous calendar month as "YYYY-MM". */
export function prevMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 2, 1));
  return d.toISOString().slice(0, 7);
}

export function formatManilaTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: MANILA,
  });
}

export function formatManilaDateTime(iso: string): string {
  const d = new Date(iso);
  return `${manilaDate(d)} ${formatManilaTime(iso)}`;
}

export function formatHourRange(hour: number): string {
  const hh = String(hour).padStart(2, "0");
  return `${hh}:00 – ${hh}:59`;
}
