import { describe, expect, it } from "vitest";

import { computeWorkedDays, findApplicableContract } from "@/lib/services/payroll-service";
import type { AttendanceRecord, Contract } from "@/types/domain";

const contract = (overrides: Partial<Contract> = {}): Contract => ({
  id: "contract-1",
  employeeId: "employee-1",
  reference: "C-001",
  title: "Full-time",
  startDate: "2026-01-01",
  endDate: "2026-12-31",
  department: "Engineering",
  position: "Engineer",
  status: "ACTIVE",
  monthlySalary: 50000,
  ...overrides,
});

describe("payroll service domain rules", () => {
  it("selects the contract that overlaps the payroll period", () => {
    const oldContract = contract({ id: "old", endDate: "2026-08-31", status: "EXPIRED" });
    const currentContract = contract({ id: "current", startDate: "2026-09-01" });

    expect(findApplicableContract("employee-1", "2026-09-01", "2026-09-30", [oldContract, currentContract]).contract).toBe(currentContract);
    expect(findApplicableContract("employee-2", "2026-09-01", "2026-09-30", [currentContract]).issue).toBe("MISSING");
  });

  it("distinguishes expired, out-of-period, and overlapping inactive contracts", () => {
    expect(findApplicableContract("employee-1", "2026-09-01", "2026-09-30", [contract({ status: "EXPIRED", endDate: "2026-08-31" })]).issue).toBe("EXPIRED");
    expect(findApplicableContract("employee-1", "2026-09-01", "2026-09-30", [contract({ startDate: "2026-10-01" })]).issue).toBe("NOT_VALID_FOR_PERIOD");
    expect(findApplicableContract("employee-1", "2026-09-01", "2026-09-30", [contract({ status: "DRAFT" })]).issue).toBe("NOT_VALID_FOR_PERIOD");
  });

  it("counts distinct payable attendance days and defaults to a standard work month", () => {
    const attendance: AttendanceRecord[] = [
      { id: "1", employeeId: "employee-1", date: "2026-09-01", checkIn: "09:00", status: "PRESENT" },
      { id: "2", employeeId: "employee-1", date: "2026-09-01", checkIn: "09:05", status: "LATE" },
      { id: "3", employeeId: "employee-1", date: "2026-09-02", checkIn: "09:00", status: "ABSENT" },
      { id: "4", employeeId: "employee-2", date: "2026-09-03", checkIn: "09:00", status: "PRESENT" },
    ];

    expect(computeWorkedDays("employee-1", "2026-09-01", "2026-09-30", attendance)).toBe(1);
    expect(computeWorkedDays("employee-1", "2026-09-01", "2026-09-30", [])).toBe(22);
  });
});
