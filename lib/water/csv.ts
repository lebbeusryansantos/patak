import type { WaterLog } from "./rules";
import { formatManilaTime } from "./time";

function escapeCsv(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Formats all log entries as RFC 4180 CSV with no email or IDs.
 * Columns: date, time (Asia/Manila), amount_ml, voided (yes/no), void_reason.
 */
export function buildLogsCsv(logs: WaterLog[]): string {
  const sorted = [...logs].sort(
    (a, b) => Date.parse(a.logged_at) - Date.parse(b.logged_at),
  );
  const lines = ["date,time_asia_manila,amount_ml,voided,void_reason"];
  for (const log of sorted) {
    lines.push(
      [
        escapeCsv(log.log_date),
        escapeCsv(formatManilaTime(log.logged_at)),
        String(log.amount_ml),
        log.voided_at ? "yes" : "no",
        escapeCsv(log.void_reason ?? ""),
      ].join(","),
    );
  }
  return lines.join("\r\n") + "\r\n";
}

export function csvFilename(manilaToday: string): string {
  return `patak-log-${manilaToday}.csv`;
}
