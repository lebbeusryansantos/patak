import { describe, expect, it } from "vitest";
import {
  availableMonths,
  buildHistory,
  buildHistoryForMonth,
  carryoverFor,
  dayStatus,
  filterHistory,
  firstUseFrom,
  goalForDate,
  hourCheck,
  intakeForDate,
  type Ctx,
  type GoalChange,
  type WaterLog,
} from "./rules";

let n = 0;
function log(
  log_date: string,
  amount_ml: number,
  opts: Partial<WaterLog> = {},
): WaterLog {
  n += 1;
  return {
    id: `log-${n}`,
    amount_ml,
    logged_at: `${log_date}T04:00:00.000Z`, // noon Manila
    log_date,
    voided_at: null,
    void_reason: null,
    ...opts,
  };
}

function goal(effective_date: string, goal_ml: number, created = 0): GoalChange {
  n += 1;
  return {
    id: `goal-${n}`,
    effective_date,
    goal_ml,
    created_at: new Date(Date.UTC(2026, 0, 1, 0, 0, created)).toISOString(),
  };
}

function ctx(logs: WaterLog[], goalChanges: GoalChange[], firstUse: string | null): Ctx {
  return { logs, goalChanges, firstUse };
}

describe("goalForDate", () => {
  it("defaults to 2000 when nothing is set", () => {
    expect(goalForDate([], "2027-01-05")).toBe(2000);
  });
  it("uses the latest change on or before the day", () => {
    const g = [goal("2027-01-02", 3000), goal("2027-01-05", 2000)];
    expect(goalForDate(g, "2027-01-01")).toBe(2000); // before any change
    expect(goalForDate(g, "2027-01-03")).toBe(3000);
    expect(goalForDate(g, "2027-01-05")).toBe(2000);
  });
  it("breaks same-day ties with the newest change", () => {
    const g = [goal("2027-01-02", 3000, 1), goal("2027-01-02", 2000, 2)];
    expect(goalForDate(g, "2027-01-02")).toBe(2000);
  });
  it("ignores future changes", () => {
    expect(goalForDate([goal("2027-02-01", 3000)], "2027-01-31")).toBe(2000);
  });
});

describe("intakeForDate / void", () => {
  it("excludes void entries and other days", () => {
    const logs = [
      log("2027-01-02", 550),
      log("2027-01-02", 500, { voided_at: "2027-01-02T05:00:00Z" }),
      log("2027-01-03", 700),
    ];
    expect(intakeForDate(logs, "2027-01-02")).toBe(550);
  });
});

describe("carry-over", () => {
  const first = "2027-01-01";

  it("is zero on the first day of use", () => {
    expect(carryoverFor("2027-01-01", ctx([], [], first))).toBe(0);
  });

  it("carries yesterday's shortfall", () => {
    const logs = [log("2027-01-01", 1700)];
    expect(carryoverFor("2027-01-02", ctx(logs, [], first))).toBe(300);
  });

  it("caps the carry-over at 500 ml", () => {
    const logs = [log("2027-01-01", 100)];
    expect(carryoverFor("2027-01-02", ctx(logs, [], first))).toBe(500);
  });

  it("is zero when yesterday's base goal was met", () => {
    const logs = [log("2027-01-01", 2000)];
    expect(carryoverFor("2027-01-02", ctx(logs, [], first))).toBe(0);
  });

  it("counts a day with no logs as a full shortfall (capped)", () => {
    expect(carryoverFor("2027-01-03", ctx([log("2027-01-01", 2000)], [], first))).toBe(500);
  });

  it("does not carry over from before first use", () => {
    expect(carryoverFor("2027-01-05", ctx([log("2027-01-05", 100)], [], "2027-01-05"))).toBe(0);
  });

  it("does not stack: it is measured against the base goal only", () => {
    // Day 1 misses (0/2000) -> day 2 target 2500. Drinks exactly base 2000:
    // day 3 carry-over is 0, not 500.
    const logs = [log("2027-01-02", 2000)];
    const c = ctx(logs, [], first);
    expect(dayStatus("2027-01-02", c).target).toBe(2500);
    expect(carryoverFor("2027-01-03", c)).toBe(0);
  });

  it("never exceeds 500 after consecutive misses", () => {
    const c = ctx([log("2027-01-01", 0)], [], first);
    expect(carryoverFor("2027-01-02", c)).toBe(500);
    expect(carryoverFor("2027-01-03", c)).toBe(500);
    expect(carryoverFor("2027-01-04", c)).toBe(500);
  });

  it("uses yesterday's own goal (3 L) as the base", () => {
    const g = [goal("2027-01-01", 3000)];
    const logs = [log("2027-01-01", 2800)];
    expect(carryoverFor("2027-01-02", ctx(logs, g, first))).toBe(200);
  });

  it("ignores void entries when working out the shortfall", () => {
    const logs = [
      log("2027-01-01", 1500),
      log("2027-01-01", 500, { voided_at: "2027-01-01T06:00:00Z" }),
    ];
    expect(carryoverFor("2027-01-02", ctx(logs, [], first))).toBe(500);
  });
});

describe("dayStatus", () => {
  it("shows remaining and met against goal + carry-over", () => {
    const logs = [log("2027-01-01", 1500), log("2027-01-02", 1000)];
    const s = dayStatus("2027-01-02", ctx(logs, [], "2027-01-01"));
    expect(s).toMatchObject({
      baseGoal: 2000,
      carryover: 500,
      target: 2500,
      intake: 1000,
      remaining: 1500,
      met: false,
    });
  });
  it("is met when intake reaches the target, and remaining never goes negative", () => {
    const logs = [log("2027-01-01", 2000), log("2027-01-02", 2300)];
    const s = dayStatus("2027-01-02", ctx(logs, [], "2027-01-01"));
    expect(s.met).toBe(true);
    expect(s.remaining).toBe(0);
  });
  it("an exactly-reached goal counts as met", () => {
    const logs = [log("2027-01-01", 2000)];
    expect(dayStatus("2027-01-01", ctx(logs, [], "2027-01-01")).met).toBe(true);
  });
});

describe("buildHistory", () => {
  it("is empty before first use", () => {
    expect(buildHistory("2027-01-01", ctx([], [], null))).toEqual([]);
  });
  it("lists past days newest first, from yesterday back to first use", () => {
    const logs = [log("2027-01-01", 2100), log("2027-01-02", 900)];
    const h = buildHistory("2027-01-04", ctx(logs, [], "2027-01-01"));
    expect(h.map((d) => d.date)).toEqual(["2027-01-03", "2027-01-02", "2027-01-01"]);
    expect(h.map((d) => d.intake)).toEqual([0, 900, 2100]);
    expect(h.map((d) => d.met)).toEqual([false, false, true]);
  });
  it("does not include today and respects the max days", () => {
    const h = buildHistory("2027-03-01", ctx([], [], "2027-01-01"), 5);
    expect(h).toHaveLength(5);
    expect(h[0].date).toBe("2027-02-28");
  });
});

describe("history filters and months", () => {
  it("lists months from yesterday back to first use, newest first", () => {
    expect(availableMonths("2027-03-01", "2026-12-29")).toEqual([
      "2027-02",
      "2027-01",
      "2026-12",
    ]);
    expect(availableMonths("2027-01-01", "2027-01-01")).toEqual([]);
  });

  it("builds past days for a specific month without including today", () => {
    const logs = [log("2026-12-30", 2000), log("2026-12-31", 1000)];
    const c = ctx(logs, [], "2026-12-30");
    const dec = buildHistoryForMonth("2027-01-02", "2026-12", c);
    expect(dec.map((d) => d.date)).toEqual(["2026-12-31", "2026-12-30"]);
    expect(filterHistory(dec, "met").map((d) => d.date)).toEqual(["2026-12-30"]);
    expect(filterHistory(dec, "missed").map((d) => d.date)).toEqual(["2026-12-31"]);
    expect(filterHistory(dec, "all")).toHaveLength(2);
  });

  it("clips current month to yesterday", () => {
    const jan = buildHistoryForMonth("2027-01-03", "2027-01", ctx([], [], "2026-12-29"));
    expect(jan.map((d) => d.date)).toEqual(["2027-01-02", "2027-01-01"]);
  });
});

describe("hourCheck (1 L within an hour)", () => {
  const now = Date.parse("2027-01-02T04:00:00Z");
  const ago = (min: number) => new Date(now - min * 60_000).toISOString();

  it("does not warn at exactly 1000 ml", () => {
    const logs = [log("2027-01-02", 450, { logged_at: ago(10) })];
    expect(hourCheck(logs, now, 550)).toMatchObject({ warn: false, total: 1000 });
  });
  it("warns above 1000 ml including the new amount", () => {
    const logs = [log("2027-01-02", 500, { logged_at: ago(10) })];
    expect(hourCheck(logs, now, 550)).toMatchObject({ warn: true, recent: 500, total: 1050 });
  });
  it("ignores entries older than 60 minutes", () => {
    const logs = [
      log("2027-01-02", 900, { logged_at: ago(61) }),
      log("2027-01-02", 900, { logged_at: ago(60) }),
    ];
    expect(hourCheck(logs, now, 550).warn).toBe(false);
  });
  it("ignores void entries", () => {
    const logs = [
      log("2027-01-02", 900, { logged_at: ago(5), voided_at: ago(2) }),
    ];
    expect(hourCheck(logs, now, 550).warn).toBe(false);
  });
  it("warns for a single manual entry over 1 L", () => {
    expect(hourCheck([], now, 1200).warn).toBe(true);
  });
});

describe("firstUseFrom", () => {
  it("is the earliest log (even void) or goal change", () => {
    const logs = [
      log("2027-01-05", 500),
      log("2027-01-03", 500, { voided_at: "2027-01-03T05:00:00Z" }),
    ];
    expect(firstUseFrom(logs, [], null)).toBe("2027-01-03");
  });
  it("is null when nothing exists", () => {
    expect(firstUseFrom([], [], null)).toBeNull();
  });
});
