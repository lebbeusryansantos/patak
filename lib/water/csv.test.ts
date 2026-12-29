import { describe, expect, it } from "vitest";
import { buildLogsCsv, csvFilename } from "./csv";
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
  it("outputs header and Manila time with no IDs", () => {
    const csv = buildLogsCsv([makeLog()]);
    const lines = csv.trimEnd().split("\r\n");
    expect(lines).toEqual([
      "date,time_asia_manila,amount_ml,voided,void_reason",
      "2026-12-29,09:05,550,no,",
    ]);
    expect(csv).not.toContain("00000000");
  });

  it("marks voided rows and escapes commas, quotes, and newlines in reasons", () => {
    const csv = buildLogsCsv([
      makeLog({
        id: "b",
        amount_ml: 250,
        logged_at: "2026-12-29T16:30:00.000Z", // 00:30 next day Manila
        log_date: "2026-12-30",
        voided_at: "2026-12-29T16:35:00.000Z",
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
      "date,time_asia_manila,amount_ml,voided,void_reason",
      "2026-12-28,12:00,550,no,",
      '2026-12-30,00:30,250,yes,"oops, ""double"" tap"',
    ]);
  });

  it("builds patak-log-YYYY-MM-DD.csv filenames", () => {
    expect(csvFilename("2026-12-29")).toBe("patak-log-2026-12-29.csv");
  });
});
