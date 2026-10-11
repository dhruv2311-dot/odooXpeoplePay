import { afterEach, describe, expect, it } from "vitest";

import {
  canAccess,
  defaultRolePermissions,
  permissionForPath,
  resetRolePermissionsToDefault,
  setRolePermissions,
  visibleNavigation,
} from "@/lib/permissions";

describe("role permissions and navigation", () => {
  afterEach(() => {
    resetRolePermissionsToDefault("EMPLOYEE");
  });

  it("grants role defaults and denies capabilities outside the role", () => {
    expect(canAccess("EMPLOYEE", "attendance.create")).toBe(true);
    expect(canAccess("EMPLOYEE", "payrun.compute")).toBe(false);
    expect(canAccess("ADMIN", "settings.update")).toBe(true);
    expect(canAccess("HR_PAYROLL_MANAGER", "payrun.validate")).toBe(true);
  });

  it("maps nested paths to the required action", () => {
    expect(permissionForPath("/employees/new")).toBe("employee.create");
    expect(permissionForPath("/employees/123/edit")).toBe("employee.update");
    expect(permissionForPath("/time-off/requests/123")).toBe("timeoff.read");
    expect(permissionForPath("/unmapped")).toBeUndefined();
  });

  it("shows only navigation sections allowed by a role", () => {
    const employeeSections = visibleNavigation("EMPLOYEE");
    expect(employeeSections.flatMap((section) => section.items).map((item) => item.href)).toContain("/attendance");
    expect(employeeSections.flatMap((section) => section.items).map((item) => item.href)).not.toContain("/payroll");
    expect(visibleNavigation("ADMIN")).toHaveLength(6);
  });

  it("copies custom permissions and restores role defaults", () => {
    const customPermissions: typeof defaultRolePermissions.EMPLOYEE = ["reports.read"];
    setRolePermissions("EMPLOYEE", customPermissions);
    customPermissions.push("settings.update");

    expect(canAccess("EMPLOYEE", "reports.read")).toBe(true);
    expect(canAccess("EMPLOYEE", "settings.update")).toBe(false);

    resetRolePermissionsToDefault("EMPLOYEE");
    expect(canAccess("EMPLOYEE", "reports.read")).toBe(false);
  });
});
