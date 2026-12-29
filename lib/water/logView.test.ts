import { describe, expect, it } from "vitest";
import {
  applyRealtimeLogEvent,
  countActiveViewChanges,
  DEFAULT_LOG_VIEW,
  filterLogs,
  groupLogs,
  paginateLogs,
  resolveVoidReason,
  sortLogs,
  summarizeLogs,
  timePeriodForHour,
  timePeriodForIso,
  upsertWaterLog,
  type LogViewState,
} from "./logView";
import { intakeForDate, type WaterLog } from "./rules";

function entry(
  id: string,
  amount_ml: number,
  manilaTime: string,
  opts: Partial<WaterLog> = {},
): WaterLog {
  // manilaTime is "HH:MM" on 2026-12-29 Asia/Manila (+08:00)
  return {
    id,
    amount_ml,
    logged_at: new Date(`2026-12-29T${manilaTime}:00+08:00`).toISOString(),
    log_date: "2026-12-29",
    voided_at: null,
    void_reason: null,
    ...opts,
  };
}

const SAMPLE_LOGS: WaterLog[] = [
  entry("a", 250, "06:15"), // morning, active
  entry("b", 550, "09:40"), // morning, active
  entry("c", 500, "13:10", {
    voided_at: new Date("2026-12-29T13:25:00+08:00").toISOString(),
    void_reason: "Accidental entry",
  }), // afternoon, voided earlier
  entry("d", 1000, "18:05"), // evening, active
  entry("e", 550, "22:30", {
    voided_at: new Date("2026-12-29T22:45:00+08:00").toISOString(),
    void_reason: "Duplicate entry",
  }), // night, voided more recently
];

describe("summarizeLogs and active intake", () => {
  it("counts active, voided, total, and excludes voided entries from active intake", () => {
    const s = summarizeLogs(SAMPLE_LOGS);
    expect(s).toEqual({
      totalCount: 5,
      activeCount: 3,
      voidedCount: 2,
      activeIntakeMl: 1800, // 250 + 550 + 1000
    });
    expect(s.activeIntakeMl).toBe(intakeForDate(SAMPLE_LOGS, "2026-12-29"));
  });

  it("handles all entries voided cleanly with zero active intake", () => {
    const allVoided = SAMPLE_LOGS.map((l) => ({
      ...l,
      voided_at: l.voided_at ?? new Date("2026-12-29T23:00:00+08:00").toISOString(),
    }));
    expect(summarizeLogs(allVoided)).toEqual({
      totalCount: 5,
      activeCount: 0,
      voidedCount: 5,
      activeIntakeMl: 0,
    });
    expect(filterLogs(allVoided, { status: "active", amount: { mode: "any" } })).toEqual([]);
    expect(groupLogs(allVoided, "status").map((g) => g.label)).toEqual(["Voided"]);
  });
});

describe("status filtering", () => {
  it("filters All, Active, and Voided accurately", () => {
    expect(filterLogs(SAMPLE_LOGS, { status: "all", amount: { mode: "any" } })).toHaveLength(5);
    expect(
      filterLogs(SAMPLE_LOGS, { status: "active", amount: { mode: "any" } }).map((l) => l.id),
    ).toEqual(["a", "b", "d"]);
    expect(
      filterLogs(SAMPLE_LOGS, { status: "voided", amount: { mode: "any" } }).map((l) => l.id),
    ).toEqual(["c", "e"]);
  });
});

describe("amount filtering", () => {
  it("supports exact, min, max, and custom range", () => {
    expect(
      filterLogs(SAMPLE_LOGS, { status: "all", amount: { mode: "exact", value: 550 } }).map(
        (l) => l.id,
      ),
    ).toEqual(["b", "e"]);

    expect(
      filterLogs(SAMPLE_LOGS, { status: "all", amount: { mode: "min", min: 550 } }).map(
        (l) => l.id,
      ),
    ).toEqual(["b", "d", "e"]);

    expect(
      filterLogs(SAMPLE_LOGS, { status: "all", amount: { mode: "max", max: 500 } }).map(
        (l) => l.id,
      ),
    ).toEqual(["a", "c"]);

    expect(
      filterLogs(SAMPLE_LOGS, {
        status: "all",
        amount: { mode: "range", min: 500, max: 600 },
      }).map((l) => l.id),
    ).toEqual(["b", "c", "e"]);
  });

  it("combines status and amount filters cleanly", () => {
    const res = filterLogs(SAMPLE_LOGS, {
      status: "active",
      amount: { mode: "exact", value: 550 },
    });
    expect(res.map((l) => l.id)).toEqual(["b"]);
  });
});

describe("sorting", () => {
  it("sorts newest, oldest, highest, lowest, and recently voided without mutating input", () => {
    const snapshot = SAMPLE_LOGS.map((l) => l.id);

    expect(sortLogs(SAMPLE_LOGS, "newest").map((l) => l.id)).toEqual([
      "e",
      "d",
      "c",
      "b",
      "a",
    ]);
    expect(sortLogs(SAMPLE_LOGS, "oldest").map((l) => l.id)).toEqual([
      "a",
      "b",
      "c",
      "d",
      "e",
    ]);
    expect(sortLogs(SAMPLE_LOGS, "highest").map((l) => l.id)).toEqual([
      "d",
      "e",
      "b",
      "c",
      "a",
    ]);
    expect(sortLogs(SAMPLE_LOGS, "lowest").map((l) => l.id)).toEqual([
      "a",
      "c",
      "e",
      "b",
      "d",
    ]);
    // Recently voided puts newest voided_at first (e then c), then active newest first
    expect(sortLogs(SAMPLE_LOGS, "recently_voided").map((l) => l.id)).toEqual([
      "e",
      "c",
      "d",
      "b",
      "a",
    ]);
    expect(SAMPLE_LOGS.map((l) => l.id)).toEqual(snapshot);
  });
});

describe("grouping", () => {
  it("groups by status with separate Active and Voided sections", () => {
    const sorted = sortLogs(SAMPLE_LOGS, "newest");
    const groups = groupLogs(sorted, "status");
    expect(groups.map((g) => g.label)).toEqual(["Active", "Voided"]);
    expect(groups[0].logs.map((l) => l.id)).toEqual(["d", "b", "a"]);
    expect(groups[0].activeIntakeMl).toBe(1800);
    expect(groups[1].logs.map((l) => l.id)).toEqual(["e", "c"]);
    expect(groups[1].activeIntakeMl).toBe(0);
  });

  it("groups by local Asia/Manila hour", () => {
    const sameHour = [
      entry("h1", 250, "09:10"),
      entry("h2", 550, "09:50"),
      entry("h3", 500, "14:05"),
    ];
    const groups = groupLogs(sortLogs(sameHour, "newest"), "hour");
    expect(groups.map((g) => g.label)).toEqual(["14:00 – 14:59", "09:00 – 09:59"]);
    expect(groups[1].logs.map((l) => l.id)).toEqual(["h2", "h1"]);
    expect(groups[1].activeIntakeMl).toBe(800);
  });

  it("groups by Asia/Manila time periods (Morning, Afternoon, Evening, Night)", () => {
    expect(timePeriodForHour(5)).toBe("morning");
    expect(timePeriodForHour(11)).toBe("morning");
    expect(timePeriodForHour(12)).toBe("afternoon");
    expect(timePeriodForHour(16)).toBe("afternoon");
    expect(timePeriodForHour(17)).toBe("evening");
    expect(timePeriodForHour(20)).toBe("evening");
    expect(timePeriodForHour(21)).toBe("night");
    expect(timePeriodForHour(0)).toBe("night");
    expect(timePeriodForHour(4)).toBe("night");

    // 16:30 UTC is 00:30 Manila (Night)
    expect(timePeriodForIso("2026-12-29T16:30:00Z")).toBe("night");

    const groups = groupLogs(sortLogs(SAMPLE_LOGS, "newest"), "period");
    expect(groups.map((g) => g.key)).toEqual([
      "period-morning",
      "period-afternoon",
      "period-evening",
      "period-night",
    ]);
    expect(groups[0].logs.map((l) => l.id)).toEqual(["b", "a"]);
    expect(groups[1].activeIntakeMl).toBe(0); // afternoon only had voided entry c
  });
});

describe("filter state and clearing", () => {
  it("counts active view changes and resets to default cleanly", () => {
    expect(countActiveViewChanges(DEFAULT_LOG_VIEW)).toBe(0);
    const modified: LogViewState = {
      status: "active",
      sort: "highest",
      groupBy: "period",
      amount: { mode: "min", min: 500 },
    };
    expect(countActiveViewChanges(modified)).toBe(4);
    expect(countActiveViewChanges(DEFAULT_LOG_VIEW)).toBe(0);
  });
});

describe("void reasons", () => {
  it("resolves presets, custom Other reason, or empty optional reason", () => {
    expect(resolveVoidReason("Accidental entry", "")).toBe("Accidental entry");
    expect(resolveVoidReason("Other", "spilled cup")).toBe("spilled cup");
    expect(resolveVoidReason("Other", "   ")).toBe("Other");
    expect(resolveVoidReason("", "")).toBe("");
    expect(resolveVoidReason("", "custom note")).toBe("custom note");
  });
});

describe("pagination (Load more)", () => {
  it("slices visible entries and reports remaining count accurately", () => {
    const many = Array.from({ length: 35 }, (_, i) =>
      entry(`id-${i}`, 250, `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 === 0 ? "10" : "40"}`),
    );
    const page1 = paginateLogs(many, 15);
    expect(page1.items).toHaveLength(15);
    expect(page1.hasMore).toBe(true);
    expect(page1.remainingCount).toBe(20);

    const page3 = paginateLogs(many, 45);
    expect(page3.items).toHaveLength(35);
    expect(page3.hasMore).toBe(false);
    expect(page3.remainingCount).toBe(0);
  });
});

describe("Realtime synchronization and bulk void updates", () => {
  it("adds new entries, deduplicates repeated events, applies void updates, and ignores DELETE", () => {
    let state: WaterLog[] = [];
    const e1 = entry("r1", 550, "08:00");
    const e2 = entry("r2", 250, "09:00");

    state = applyRealtimeLogEvent(state, "INSERT", e1);
    state = applyRealtimeLogEvent(state, "INSERT", e1); // duplicate from local + Realtime
    state = applyRealtimeLogEvent(state, "INSERT", e2);
    expect(state).toHaveLength(2);
    expect(summarizeLogs(state).activeIntakeMl).toBe(800);

    // Individual void arrives over Realtime with preserved logged_at and separate voided_at
    const e1Voided: WaterLog = {
      ...e1,
      voided_at: new Date("2026-12-29T08:15:00+08:00").toISOString(),
      void_reason: "Incorrect amount",
    };
    state = applyRealtimeLogEvent(state, "UPDATE", e1Voided);
    expect(state).toHaveLength(2);
    expect(state.find((l) => l.id === "r1")?.logged_at).toBe(e1.logged_at);
    expect(state.find((l) => l.id === "r1")?.voided_at).toBe(e1Voided.voided_at);
    expect(summarizeLogs(state).activeIntakeMl).toBe(250);

    // Append-only: DELETE events never remove rows
    state = applyRealtimeLogEvent(state, "DELETE", e2);
    expect(state).toHaveLength(2);
  });

  it("bulk void only updates selected ids and leaves unselected entries intact", () => {
    const initial = [entry("b1", 550, "10:00"), entry("b2", 500, "10:10"), entry("b3", 250, "10:20")];
    const selected = new Set(["b1", "b3"]);
    const voidTime = new Date("2026-12-29T10:30:00+08:00").toISOString();
    const updatedRows = initial
      .filter((l) => selected.has(l.id))
      .map((l) => ({ ...l, voided_at: voidTime, void_reason: "Duplicate entry" }));

    const next = updatedRows.reduce((acc, row) => upsertWaterLog(acc, row), initial);
    expect(summarizeLogs(next)).toEqual({
      totalCount: 3,
      activeCount: 1,
      voidedCount: 2,
      activeIntakeMl: 500, // b2 untouched
    });
    expect(next.find((l) => l.id === "b2")?.voided_at).toBeNull();
  });
});
