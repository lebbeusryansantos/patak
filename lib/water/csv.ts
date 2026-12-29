import type { WaterLog } from "./rules";
import { formatManilaDateTime, formatManilaTime } from "./time";

export type CsvExportScope = "all" | "filtered" | "active" | "voided";

function escapeCsv(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Selects logs according to the chosen CSV export scope. */
export function selectLogsForCsv(
  allLogs: WaterLog[],
  scope: CsvExportScope,
  filteredLogs: WaterLog[] = [],
): WaterLog[] {
  switch (scope) {
    case "all":
      return allLogs;
    case "filtered":
      return filteredLogs;
    case "active":
      return allLogs.filter((l) => l.voided_at === null);
    case "voided":
      return allLogs.filter((l) => l.voided_at !== null);
  }
}

/**
 * Formats log entries as RFC 4180 CSV with no email or IDs.
 * Columns: date, time (Asia/Manila), amount_ml, status, voided, voided_at (Asia/Manila), void_reason.
 */
export function buildLogsCsv(logs: WaterLog[]): string {
  const sorted = [...logs].sort(
    (a, b) => Date.parse(a.logged_at) - Date.parse(b.logged_at),
  );
  const lines = [
    "date,time_asia_manila,amount_ml,status,voided,voided_at_asia_manila,void_reason",
  ];
  for (const log of sorted) {
    const isVoided = log.voided_at !== null;
    lines.push(
      [
        escapeCsv(log.log_date),
        escapeCsv(formatManilaTime(log.logged_at)),
        String(log.amount_ml),
        isVoided ? "voided" : "active",
        isVoided ? "yes" : "no",
        escapeCsv(log.voided_at ? formatManilaDateTime(log.voided_at) : ""),
        escapeCsv(log.void_reason ?? ""),
      ].join(","),
    );
  }
  return lines.join("\r\n") + "\r\n";
}

export function csvFilename(
  manilaToday: string,
  scope: CsvExportScope = "all",
): string {
  if (scope === "all") return `patak-log-${manilaToday}.csv`;
  return `patak-log-${scope}-${manilaToday}.csv`;
}
