import { addDays, manilaDate, monthBounds, prevMonth } from "./time";

export const GOAL_OPTIONS = [2000, 3000] as const;
export const DEFAULT_GOAL_ML = 2000;
export const QUICK_ADD_ML = 550;
export const MAX_ENTRY_ML = 5000;
export const MAX_CARRYOVER_ML = 500;
export const HOUR_LIMIT_ML = 1000;
export const HOUR_MS = 60 * 60 * 1000;
export const HISTORY_DAYS = 30;

export type WaterLog = {
  id: string;
  amount_ml: number;
  logged_at: string;
  log_date: string; // Manila day, "YYYY-MM-DD"
  voided_at: string | null;
  void_reason: string | null;
};

export type GoalChange = {
  id: string;
  effective_date: string; // "YYYY-MM-DD"
  goal_ml: number;
  created_at: string;
};

export type Ctx = {
  logs: WaterLog[];
  goalChanges: GoalChange[];
  /** First day the app was ever used (Manila date), or null if never. */
  firstUse: string | null;
};

export type DayStatus = {
  date: string;
  baseGoal: number;
  carryover: number;
  target: number; // baseGoal + carryover
  intake: number;
  remaining: number;
  met: boolean;
};

/** Earliest of the given dates, ignoring nulls. */
export function earliestDate(dates: (string | null | undefined)[]): string | null {
  let best: string | null = null;
  for (const d of dates) {
    if (d && (best === null || d < best)) best = d;
  }
  return best;
}

/** Goal for a day = latest change with effective_date <= day; default 2 L. */
export function goalForDate(goalChanges: GoalChange[], date: string): number {
  let best: GoalChange | null = null;
  for (const g of goalChanges) {
    if (g.effective_date > date) continue;
    if (
      best === null ||
      g.effective_date > best.effective_date ||
      (g.effective_date === best.effective_date &&
        Date.parse(g.created_at) > Date.parse(best.created_at))
    ) {
      best = g;
    }
  }
  return best ? best.goal_ml : DEFAULT_GOAL_ML;
}

/** Sum of non-void logs on a Manila day. */
export function intakeForDate(logs: WaterLog[], date: string): number {
  let sum = 0;
  for (const l of logs) {
    if (l.log_date === date && l.voided_at === null) sum += l.amount_ml;
  }
  return sum;
}

/** The first day the app was used: first log (even if voided) or first goal change. */
export function firstUseFrom(
  logs: WaterLog[],
  goalChanges: GoalChange[],
  hint: string | null = null,
): string | null {
  return earliestDate([
    hint,
    ...logs.map((l) => l.log_date),
    ...goalChanges.map((g) => manilaDate(new Date(g.created_at))),
  ]);
}

/**
 * Carry-over INTO `date`: yesterday's shortfall against yesterday's BASE goal,
 * capped at 500 ml. Because it is measured against the base goal only, it never
 * stacks. Nothing carries over from before the first day of use.
 */
export function carryoverFor(date: string, ctx: Ctx): number {
  if (ctx.firstUse === null) return 0;
  const prev = addDays(date, -1);
  if (prev < ctx.firstUse) return 0;
  const shortfall = goalForDate(ctx.goalChanges, prev) - intakeForDate(ctx.logs, prev);
  return Math.min(MAX_CARRYOVER_ML, Math.max(0, shortfall));
}

export function dayStatus(date: string, ctx: Ctx): DayStatus {
  const baseGoal = goalForDate(ctx.goalChanges, date);
  const carryover = carryoverFor(date, ctx);
  const target = baseGoal + carryover;
  const intake = intakeForDate(ctx.logs, date);
  return {
    date,
    baseGoal,
    carryover,
    target,
    intake,
    remaining: Math.max(0, target - intake),
    met: intake >= target,
  };
}

/** Past days (not today), newest first, from yesterday back to first use. */
export function buildHistory(
  today: string,
  ctx: Ctx,
  maxDays: number = HISTORY_DAYS,
): DayStatus[] {
  if (ctx.firstUse === null) return [];
  const rows: DayStatus[] = [];
  for (let i = 1; i <= maxDays; i++) {
    const date = addDays(today, -i);
    if (date < ctx.firstUse) break;
    rows.push(dayStatus(date, ctx));
  }
  return rows;
}

export type HistoryOutcome = "all" | "met" | "missed";

/** Every "YYYY-MM" containing at least one past day, newest first. */
export function availableMonths(today: string, firstUse: string | null): string[] {
  if (firstUse === null) return [];
  const yesterday = addDays(today, -1);
  if (yesterday < firstUse) return [];
  const firstYm = firstUse.slice(0, 7);
  const months: string[] = [];
  for (let ym = yesterday.slice(0, 7); ym >= firstYm; ym = prevMonth(ym)) {
    months.push(ym);
  }
  return months;
}

/** Past days within a single "YYYY-MM" month (never including today), newest first. */
export function buildHistoryForMonth(
  today: string,
  month: string,
  ctx: Ctx,
): DayStatus[] {
  if (ctx.firstUse === null) return [];
  const yesterday = addDays(today, -1);
  if (yesterday < ctx.firstUse) return [];
  const { start, end } = monthBounds(month);
  const top = end < yesterday ? end : yesterday;
  const bottom = start > ctx.firstUse ? start : ctx.firstUse;
  if (top < bottom) return [];
  const rows: DayStatus[] = [];
  for (let d = top; d >= bottom; d = addDays(d, -1)) {
    rows.push(dayStatus(d, ctx));
  }
  return rows;
}

export function filterHistory(
  rows: DayStatus[],
  outcome: HistoryOutcome,
): DayStatus[] {
  if (outcome === "met") return rows.filter((r) => r.met);
  if (outcome === "missed") return rows.filter((r) => !r.met);
  return rows;
}

/**
 * Warn when logging `amount` would put the last 60 minutes (including the new
 * entry, excluding void entries) over 1000 ml.
 */
export function hourCheck(
  logs: WaterLog[],
  nowMs: number,
  amount: number,
): { warn: boolean; recent: number; total: number } {
  let recent = 0;
  for (const l of logs) {
    if (l.voided_at !== null) continue;
    if (Date.parse(l.logged_at) > nowMs - HOUR_MS) recent += l.amount_ml;
  }
  const total = recent + amount;
  return { warn: total > HOUR_LIMIT_ML, recent, total };
}

export function formatMl(ml: number): string {
  return `${ml.toLocaleString("en-US")} ml`;
}
