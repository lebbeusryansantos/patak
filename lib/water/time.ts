const MANILA = "Asia/Manila";

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: MANILA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The Asia/Manila calendar day of an instant, as "YYYY-MM-DD". */
export function manilaDate(instant: Date): string {
  return dayFormatter.format(instant);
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

export function formatManilaTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: MANILA,
  });
}
