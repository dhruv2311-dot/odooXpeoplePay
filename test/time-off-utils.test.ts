import { describe, expect, it } from "vitest";

import {
  calculateAllocationRemaining,
  calculateRequestDuration,
  canApproveTimeOffRequest,
  findApplicableAllocation,
  isAllocationAvailable,
  usableAllocationRemaining,
} from "@/lib/time-off-utils";
import type { TimeOffAllocation, TimeOffRequest, TimeOffType } from "@/types/domain";

const allocation: TimeOffAllocation = {
  id: "allocation-1",
  employeeId: "employee-1",
  typeId: "annual",
  type: "Annual Leave",
  allocatedDays: 20,
  usedDays: 3,
  remainingDays: 17,
  validFrom: "2026-01-01",
  validTo: "2026-12-31",
  status: "ACTIVE",
};

const request: TimeOffRequest = {
  id: "request-1",
  employeeId: "employee-1",
  typeId: "annual",
  type: "Annual Leave",
  allocationId: allocation.id,
  startDate: "2026-10-12",
  endDate: "2026-10-13",
  days: 2,
  status: "PENDING",
  reason: "Personal leave",
};

const annualLeaveType: TimeOffType = {
  id: "annual",
  name: "Annual Leave",
  unit: "DAYS",
  allocationRequired: true,
  approvalRequired: true,
  payrollIntegration: false,
  status: "ACTIVE",
};

describe("time-off utilities", () => {
  it("counts inclusive date ranges and converts hours to workdays", () => {
    expect(calculateRequestDuration("2026-10-12", "2026-10-14")).toBe(3);
    expect(calculateRequestDuration("2026-10-12", "2026-10-14", "HOURS")).toBe(24);
    expect(calculateRequestDuration("2026-10-14", "2026-10-12")).toBe(0);
  });

  it("uses only active or approved allocations and never returns a negative balance", () => {
    expect(isAllocationAvailable(allocation)).toBe(true);
    expect(usableAllocationRemaining(allocation)).toBe(17);
    expect(usableAllocationRemaining({ ...allocation, status: "EXPIRED" })).toBe(0);
    expect(calculateAllocationRemaining(5, 8)).toBe(0);
  });

  it("matches an employee/type allocation only when its dates cover the request", () => {
    const outsideWindow = { ...allocation, id: "outside", validTo: "2026-09-30" };
    expect(findApplicableAllocation([outsideWindow, allocation], "employee-1", "annual", "2026-10-12")).toBe(allocation);
    expect(findApplicableAllocation([allocation], "employee-2", "annual", "2026-10-12")).toBeUndefined();
  });

  it("requires a pending request and sufficient allocation balance when required", () => {
    expect(canApproveTimeOffRequest(request, allocation, annualLeaveType)).toEqual({ canApprove: true });
    expect(canApproveTimeOffRequest(request, undefined, annualLeaveType).canApprove).toBe(false);
    expect(canApproveTimeOffRequest({ ...request, status: "APPROVED" }, allocation).canApprove).toBe(false);
    expect(canApproveTimeOffRequest({ ...request, days: 18 }, allocation).canApprove).toBe(false);
  });
});
