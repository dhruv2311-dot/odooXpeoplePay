import { describe, expect, it } from "vitest";

import {
  calculateSalary,
  evaluateSafeFormula,
  validateFormulaSyntax,
  validateRuleDependencies,
} from "@/lib/salary-calculator";
import type { SalaryRule } from "@/types/domain";

function rule(overrides: Partial<SalaryRule> & Pick<SalaryRule, "id" | "code" | "category" | "sequence">): SalaryRule {
  return {
    name: overrides.code,
    computationType: "FIXED",
    status: "ACTIVE",
    ...overrides,
  };
}

describe("salary calculation", () => {
  it("evaluates arithmetic with precedence, parentheses, variables, and unary signs", () => {
    expect(evaluateSafeFormula("-(BASIC + 20) / 2", { BASIC: 100 })).toBe(-60);
    expect(evaluateSafeFormula("BASIC * 0.15", { BASIC: 2000 })).toBe(300);
  });

  it("rejects executable syntax, unresolved references, and division by zero", () => {
    expect(() => evaluateSafeFormula("process.exit()", {})).toThrow();
    expect(() => evaluateSafeFormula("MISSING + 1", {})).toThrow(/Undefined rule reference/);
    expect(() => evaluateSafeFormula("5 / 0", {})).toThrow(/Division by zero/);
    expect(validateFormulaSyntax("BASIC * 10")).toEqual({ valid: true });
    expect(validateFormulaSyntax("BASIC +")).toMatchObject({ valid: false });
  });

  it("calculates fixed, percentage, and formula rules into payroll totals", () => {
    const result = calculateSalary(
      [
        rule({ id: "tax", code: "TAX", category: "DEDUCTION", sequence: 3, computationType: "PERCENTAGE", basedOn: ["BASIC"], percentage: 10 }),
        rule({ id: "basic", code: "BASIC", category: "BASIC", sequence: 1, amount: 0 }),
        rule({ id: "allowance", code: "HRA", category: "ALLOWANCE", sequence: 2, computationType: "FORMULA", formula: "BASIC * 0.2" }),
      ],
      { baseSalary: 50000 },
    );

    expect(result.errors).toEqual([]);
    expect(result.totals).toEqual({ basic: 50000, allowances: 10000, gross: 60000, deductions: 5000, net: 55000 });
    expect(result.rules.map((item) => item.code)).toEqual(["BASIC", "HRA", "TAX"]);
  });

  it("reports missing formulas and invalid rule dependencies without crashing", () => {
    const rules = [
      rule({ id: "a", code: "ALLOWANCE", category: "ALLOWANCE", sequence: 2, computationType: "FORMULA", formula: "BASIC + 100" }),
      rule({ id: "b", code: "BASIC", category: "BASIC", sequence: 1, amount: 1000 }),
      rule({ id: "c", code: "TAX", category: "DEDUCTION", sequence: 3, computationType: "PERCENTAGE", basedOn: ["UNKNOWN"], percentage: 10 }),
    ];

    expect(calculateSalary(rules).errors).toHaveLength(1);
    expect(validateRuleDependencies(rules).some((issue) => issue.ruleCode === "TAX" && issue.type === "error")).toBe(true);
  });
});
