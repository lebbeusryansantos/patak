import { describe, expect, it } from "vitest";
import {
  addDays,
  formatHourRange,
  formatManilaDateTime,
  manilaDate,
  manilaHour,
  msUntilNextManilaMidnight,
} from "./time";

describe("manilaDate (Asia/Manila day)", () => {
  it("is still the same day one second before Manila midnight", () => {
    expect(manilaDate(new Date("2026-12-31T15:59:59Z"))).toBe("2026-12-31");
  });
  it("rolls over exactly at Manila midnight (16:00 UTC)", () => {
    expect(manilaDate(new Date("2026-12-31T16:00:00Z"))).toBe("2027-01-01");
  });
  it("uses Manila, not UTC, in the early morning", () => {
    // 00:30 Manila on 29 Dec is 16:30 UTC on 28 Dec.
    expect(manilaDate(new Date("2026-12-28T16:30:00Z"))).toBe("2026-12-29");
  });
});

describe("addDays", () => {
  it("crosses month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
  });
});

describe("msUntilNextManilaMidnight", () => {
  it("counts to the next Manila midnight", () => {
    const now = new Date("2026-12-31T15:00:00Z"); // 23:00 Manila
    expect(msUntilNextManilaMidnight(now)).toBe(60 * 60 * 1000);
  });
  it("is a full day just after midnight", () => {
    const now = new Date("2026-12-31T16:00:00Z"); // 00:00 Manila, 1 Jan
    expect(msUntilNextManilaMidnight(now)).toBe(24 * 60 * 60 * 1000);
  });
});

describe("manilaHour and format helpers", () => {
  it("returns 0-23 in Asia/Manila (never 24)", () => {
    expect(manilaHour("2026-12-29T16:00:00Z")).toBe(0); // 00:00 Manila
    expect(manilaHour("2026-12-29T15:59:00Z")).toBe(23); // 23:59 Manila
    expect(formatHourRange(0)).toBe("00:00 – 00:59");
    expect(formatManilaDateTime("2026-12-29T16:35:00Z")).toBe("2026-12-30 00:35");
  });
});
