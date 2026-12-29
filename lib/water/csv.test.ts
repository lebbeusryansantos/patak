import { describe, expect, it } from "vitest";
import { buildLogsCsv, csvFilename, selectLogsForCsv } from "./csv";
import type { WaterLog } from "./rules";

function makeLog(overrides: Partial<WaterLog> = {}): WaterLog {
  return {
    id: "00000000-0000-0000-0000-000000000001",
    amount_ml: 550,
    logged_at: "2026-12-29T01:05:00.000Z", // 09:05 Asia/Manila
    log_date: "2026-12-29",
    voided_at: null,
    void_reason: null,
    ...overrides,
  };
}

describe("buildLogsCsv", () => {
  it("outputs header, status, Manila time, and no IDs or email", () => {
    const csv = buildLogsCsv([makeLog()]);
    const lines = csv.trimEnd().split("\r\n");
    expect(lines).toEqual([
      "date,time_asia_manila,amount_ml,status,voided,voided_at_asia_manila,void_reason",
      "2026-12-29,09:05,550,active,no,,",
    ]);
    expect(csv).not.toContain("00000000");
  });

  it("includes voided status, separate voided_at Manila timestamp, and escaped reason", () => {
    const csv = buildLogsCsv([
      makeLog({
        id: "b",
        amount_ml: 250,
        logged_at: "2026-12-29T16:30:00.000Z", // 00:30 next day Manila
        log_date: "2026-12-30",
        voided_at: "2026-12-29T16:35:00.000Z", // 2026-12-30 00:35 Manila
        void_reason: 'oops, "double" tap',
      }),
      makeLog({
        id: "a",
        amount_ml: 550,
        logged_at: "2026-12-28T04:00:00.000Z", // 12:00 Manila
        log_date: "2026-12-28",
      }),
    ]);
    const lines = csv.trimEnd().split("\r\n");
    expect(lines).toEqual([
      "date,time_asia_manila,amount_ml,status,voided,voided_at_asia_manila,void_reason",
      "2026-12-28,12:00,550,active,no,,",
      '2026-12-30,00:30,250,voided,yes,2026-12-30 00:35,"oops, ""double"" tap"',
    ]);
  });

  it("supports All, Filtered, Active, and Voided export scopes without omitting voided from All", () => {
    const active = makeLog({ id: "1", amount_ml: 550 });
    const voided = makeLog({
      id: "2",
      amount_ml: 250,
      voided_at: "2026-12-29T02:00:00.000Z",
    });
    const all = [active, voided];

    expect(selectLogsForCsv(all, "all")).toHaveLength(2);
    expect(selectLogsForCsv(all, "active").map((l) => l.id)).toEqual(["1"]);
    expect(selectLogsForCsv(all, "voided").map((l) => l.id)).toEqual(["2"]);
    expect(selectLogsForCsv(all, "filtered", [voided]).map((l) => l.id)).toEqual(["2"]);
  });

  it("builds scoped CSV filenames", () => {
    expect(csvFilename("2026-12-29")).toBe("patak-log-2026-12-29.csv");
    expect(csvFilename("2026-12-29", "all")).toBe("patak-log-2026-12-29.csv");
    expect(csvFilename("2026-12-29", "filtered")).toBe("patak-log-filtered-2026-12-29.csv");
    expect(csvFilename("2026-12-29", "active")).toBe("patak-log-active-2026-12-29.csv");
    expect(csvFilename("2026-12-29", "voided")).toBe("patak-log-voided-2026-12-29.csv");
  });
});
