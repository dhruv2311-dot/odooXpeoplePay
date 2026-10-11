import { describe, expect, it } from "vitest";

import { deriveAttendanceStatus, scheduleDayForDate } from "@/lib/attendance-utils";
import type { WorkingSchedule } from "@/types/domain";

const schedule: WorkingSchedule = {
  id: "schedule-1",
  name: "Standard",
  type: "STANDARD",
  status: "ACTIVE",
  timezone: "UTC",
  weeklyHours: 40,
  days: [
    { day: "Monday", enabled: true, startTime: "09:00", endTime: "17:00", breakMinutes: 60 },
    { day: "Sunday", enabled: false, startTime: "09:00", endTime: "17:00", breakMinutes: 60 },
  ],
};

describe("attendance utilities", () => {
  it("resolves the schedule day from a calendar date", () => {
    expect(scheduleDayForDate("2026-10-12", schedule)?.day).toBe("Monday");
    expect(scheduleDayForDate("2026-10-11", schedule)?.enabled).toBe(false);
    expect(scheduleDayForDate("2026-10-12")).toBeUndefined();
  });

  it("prioritizes manual edits, absent days, and missing checkouts", () => {
    expect(deriveAttendanceStatus({ checkIn: "09:00", checkOut: "17:00", manuallyEdited: true })).toBe("MANUAL_EDIT");
    expect(deriveAttendanceStatus({ checkIn: "", checkOut: "" })).toBe("ABSENT");
    expect(deriveAttendanceStatus({ checkIn: "09:00", checkOut: "" })).toBe("MISSING_CHECKOUT");
  });

  it("classifies late, overtime, and ordinary attendance", () => {
    const day = { startTime: "09:00", endTime: "17:00", breakMinutes: 60 };
    expect(deriveAttendanceStatus({ checkIn: "09:01", checkOut: "17:00" }, day)).toBe("LATE");
    expect(deriveAttendanceStatus({ checkIn: "08:30", checkOut: "18:00" }, day)).toBe("OVERTIME");
    expect(deriveAttendanceStatus({ checkIn: "09:00", checkOut: "17:00" }, day)).toBe("PRESENT");
  });
});
