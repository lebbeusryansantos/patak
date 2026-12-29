import type { WaterLog } from "./rules";
import { formatHourRange, manilaHour } from "./time";

export type LogStatusFilter = "all" | "active" | "voided";
export type LogSortOption =
  | "newest"
  | "oldest"
  | "highest"
  | "lowest"
  | "recently_voided";
export type LogGroupBy = "none" | "status" | "hour" | "period";
export type AmountFilterMode = "any" | "exact" | "min" | "max" | "range";
export type TimePeriod = "morning" | "afternoon" | "evening" | "night";

export type AmountFilter = {
  mode: AmountFilterMode;
  value?: number;
  min?: number;
  max?: number;
};

export type LogViewState = {
  status: LogStatusFilter;
  sort: LogSortOption;
  groupBy: LogGroupBy;
  amount: AmountFilter;
};

export type LogSummary = {
  totalCount: number;
  activeCount: number;
  voidedCount: number;
  activeIntakeMl: number;
};

export type LogGroup = {
  key: string;
  label: string;
  logs: WaterLog[];
  activeIntakeMl: number;
};

export const AMOUNT_PRESETS = [250, 500, 550, 1000] as const;

export const VOID_REASON_PRESETS = [
  "Incorrect amount",
  "Accidental entry",
  "Duplicate entry",
  "Other",
] as const;

export type VoidReasonPreset = (typeof VOID_REASON_PRESETS)[number];

export const DEFAULT_LOG_PAGE_SIZE = 15;

export const DEFAULT_LOG_VIEW: LogViewState = {
  status: "all",
  sort: "newest",
  groupBy: "none",
  amount: { mode: "any" },
};

/**
 * Asia/Manila local time period definitions:
 * - Morning:   05:00 - 11:59
 * - Afternoon: 12:00 - 16:59
 * - Evening:   17:00 - 20:59
 * - Night:     21:00 - 04:59
 */
const PERIOD_META: Record<TimePeriod, { label: string; order: number }> = {
  morning: { label: "Morning (05:00 – 11:59)", order: 0 },
  afternoon: { label: "Afternoon (12:00 – 16:59)", order: 1 },
  evening: { label: "Evening (17:00 – 20:59)", order: 2 },
  night: { label: "Night (21:00 – 04:59)", order: 3 },
};

export function timePeriodForHour(hour: number): TimePeriod {
  if (hour >= 5 && hour <= 11) return "morning";
  if (hour >= 12 && hour <= 16) return "afternoon";
  if (hour >= 17 && hour <= 20) return "evening";
  return "night";
}

export function timePeriodForIso(iso: string): TimePeriod {
  return timePeriodForHour(manilaHour(iso));
}

/**
 * Summary counts and active intake total for a list of logs.
 * Voided entries are always excluded from activeIntakeMl.
 */
export function summarizeLogs(logs: WaterLog[]): LogSummary {
  let activeCount = 0;
  let voidedCount = 0;
  let activeIntakeMl = 0;
  for (const log of logs) {
    if (log.voided_at === null) {
      activeCount += 1;
      activeIntakeMl += log.amount_ml;
    } else {
      voidedCount += 1;
    }
  }
  return {
    totalCount: logs.length,
    activeCount,
    voidedCount,
    activeIntakeMl,
  };
}

export function isAmountFilterActive(filter: AmountFilter): boolean {
  if (filter.mode === "any") return false;
  if (filter.mode === "exact") return filter.value !== undefined;
  if (filter.mode === "min") return filter.min !== undefined;
  if (filter.mode === "max") return filter.max !== undefined;
  return filter.min !== undefined || filter.max !== undefined;
}

export function countActiveViewChanges(view: LogViewState): number {
  let count = 0;
  if (view.status !== "all") count += 1;
  if (view.sort !== "newest") count += 1;
  if (view.groupBy !== "none") count += 1;
  if (isAmountFilterActive(view.amount)) count += 1;
  return count;
}

export function matchesAmountFilter(amountMl: number, filter: AmountFilter): boolean {
  switch (filter.mode) {
    case "any":
      return true;
    case "exact":
      return filter.value === undefined || amountMl === filter.value;
    case "min":
      return filter.min === undefined || amountMl >= filter.min;
    case "max":
      return filter.max === undefined || amountMl <= filter.max;
    case "range": {
      const aboveMin = filter.min === undefined || amountMl >= filter.min;
      const belowMax = filter.max === undefined || amountMl <= filter.max;
      return aboveMin && belowMax;
    }
  }
}

export function filterLogs(
  logs: WaterLog[],
  view: Pick<LogViewState, "status" | "amount">,
): WaterLog[] {
  return logs.filter((log) => {
    if (view.status === "active" && log.voided_at !== null) return false;
    if (view.status === "voided" && log.voided_at === null) return false;
    return matchesAmountFilter(log.amount_ml, view.amount);
  });
}

function compareNewest(a: WaterLog, b: WaterLog): number {
  const diff = Date.parse(b.logged_at) - Date.parse(a.logged_at);
  return diff !== 0 ? diff : a.id.localeCompare(b.id);
}

/** Pure sort that never mutates the input array or database records. */
export function sortLogs(logs: WaterLog[], sort: LogSortOption): WaterLog[] {
  const copy = logs.slice();
  switch (sort) {
    case "newest":
      return copy.sort(compareNewest);
    case "oldest":
      return copy.sort((a, b) => {
        const diff = Date.parse(a.logged_at) - Date.parse(b.logged_at);
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      });
    case "highest":
      return copy.sort((a, b) =>
        b.amount_ml !== a.amount_ml ? b.amount_ml - a.amount_ml : compareNewest(a, b),
      );
    case "lowest":
      return copy.sort((a, b) =>
        a.amount_ml !== b.amount_ml ? a.amount_ml - b.amount_ml : compareNewest(a, b),
      );
    case "recently_voided":
      return copy.sort((a, b) => {
        const aVoid = a.voided_at !== null ? Date.parse(a.voided_at) : -Infinity;
        const bVoid = b.voided_at !== null ? Date.parse(b.voided_at) : -Infinity;
        if (aVoid !== bVoid) return bVoid - aVoid;
        return compareNewest(a, b);
      });
  }
}

export function groupLogs(logs: WaterLog[], groupBy: LogGroupBy): LogGroup[] {
  if (logs.length === 0) return [];

  if (groupBy === "none") {
    return [
      {
        key: "all",
        label: "",
        logs,
        activeIntakeMl: summarizeLogs(logs).activeIntakeMl,
      },
    ];
  }

  if (groupBy === "status") {
    const active = logs.filter((l) => l.voided_at === null);
    const voided = logs.filter((l) => l.voided_at !== null);
    const groups: LogGroup[] = [];
    if (active.length > 0) {
      groups.push({
        key: "status-active",
        label: "Active",
        logs: active,
        activeIntakeMl: summarizeLogs(active).activeIntakeMl,
      });
    }
    if (voided.length > 0) {
      groups.push({
        key: "status-voided",
        label: "Voided",
        logs: voided,
        activeIntakeMl: 0,
      });
    }
    return groups;
  }

  if (groupBy === "hour") {
    const buckets = new Map<number, WaterLog[]>();
    for (const log of logs) {
      const h = manilaHour(log.logged_at);
      const list = buckets.get(h);
      if (list) list.push(log);
      else buckets.set(h, [log]);
    }
    return Array.from(buckets.entries()).map(([hour, items]) => ({
      key: `hour-${hour}`,
      label: formatHourRange(hour),
      logs: items,
      activeIntakeMl: summarizeLogs(items).activeIntakeMl,
    }));
  }

  // groupBy === "period"
  const buckets = new Map<TimePeriod, WaterLog[]>();
  for (const log of logs) {
    const p = timePeriodForIso(log.logged_at);
    const list = buckets.get(p);
    if (list) list.push(log);
    else buckets.set(p, [log]);
  }
  return Array.from(buckets.entries())
    .sort(([a], [b]) => PERIOD_META[a].order - PERIOD_META[b].order)
    .map(([period, items]) => ({
      key: `period-${period}`,
      label: PERIOD_META[period].label,
      logs: items,
      activeIntakeMl: summarizeLogs(items).activeIntakeMl,
    }));
}

export function paginateLogs(
  logs: WaterLog[],
  visibleCount: number,
): { items: WaterLog[]; hasMore: boolean; remainingCount: number } {
  const safeCount = Math.max(0, visibleCount);
  const items = logs.slice(0, safeCount);
  const remainingCount = Math.max(0, logs.length - items.length);
  return {
    items,
    hasMore: remainingCount > 0,
    remainingCount,
  };
}

/** Resolves a preset + optional custom text into the stored void_reason string. */
export function resolveVoidReason(
  preset: VoidReasonPreset | "",
  customText: string,
): string {
  if (preset === "") return customText.trim();
  if (preset === "Other") return customText.trim() || "Other";
  return preset;
}

/** Pure Realtime/local log upsert helper (prevents duplicates by id). */
export function upsertWaterLog(logs: WaterLog[], row: WaterLog): WaterLog[] {
  const idx = logs.findIndex((l) => l.id === row.id);
  if (idx >= 0) {
    const next = logs.slice();
    next[idx] = row;
    return next;
  }
  return [...logs, row].sort(
    (a, b) => Date.parse(a.logged_at) - Date.parse(b.logged_at),
  );
}

/** Applies a Supabase Realtime postgres_changes payload safely (append-only). */
export function applyRealtimeLogEvent(
  logs: WaterLog[],
  eventType: "INSERT" | "UPDATE" | "DELETE",
  row: WaterLog | null,
): WaterLog[] {
  if (eventType === "DELETE" || !row) return logs;
  return upsertWaterLog(logs, row);
}
