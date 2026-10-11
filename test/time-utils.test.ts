import { describe, expect, it } from "vitest";

import {
  calculateDuration,
  calculateWeeklyMinutes,
  calculateWorkedMinutes,
  formatDuration,
  parseTime,
} from "@/lib/time-utils";

describe("time utilities", () => {
  it("parses valid 24-hour times and rejects invalid values", () => {
    expect(parseTime("00:00")).toBe(0);
    expect(parseTime("23:59")).toBe(1439);
    expect(parseTime("24:00")).toBeNull();
    expect(parseTime("9:30")).toBeNull();
    expect(parseTime(undefined)).toBeNull();
  });

  it("calculates elapsed time after subtracting a break", () => {
    expect(calculateDuration("09:00", "17:30", 30)).toBe(480);
    expect(calculateWorkedMinutes("09:00", "17:30", 60)).toBe(450);
    expect(calculateDuration("09:00", "09:30", 45)).toBe(0);
  });

  it("returns zero for invalid or reverse time ranges and clamps negative breaks", () => {
    expect(calculateDuration("17:00", "09:00")).toBe(0);
    expect(calculateDuration("invalid", "09:00")).toBe(0);
    expect(calculateDuration("09:00", "10:00", -15)).toBe(60);
  });

  it("sums enabled schedule days only", () => {
    expect(
      calculateWeeklyMinutes([
        { enabled: true, startTime: "09:00", endTime: "17:00", breakMinutes: 60 },
        { enabled: false, startTime: "09:00", endTime: "17:00" },
        { enabled: true, startTime: "10:00", endTime: "14:00" },
      ]),
    ).toBe(660);
    expect(calculateWeeklyMinutes(undefined)).toBe(0);
  });

  it("formats rounded non-negative durations", () => {
    expect(formatDuration(490)).toBe("8h 10m");
    expect(formatDuration(59.6)).toBe("1h 00m");
    expect(formatDuration(-5)).toBe("0h 00m");
  });
});
