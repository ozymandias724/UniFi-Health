import type { UniversityFinanceSummary } from "../types/finance.ts";
import { getFinancialTotals } from "./getFinancialTotals.ts";
import { getRevenueCoverageRating } from "./getFinanceColor.ts";
import { getRevenueCoverage } from "./getRevenueCoverage.ts";

type SectorFinanceRecord = Pick<UniversityFinanceSummary,
  "rev_total_current" | "exp_total_current">;

// Input is the selected population for one reporting year.
export function buildSectorSummary(finances: readonly SectorFinanceRecord[]) {
  const gradeDistribution = { A: 0, B: 0, C: 0, D: 0, F: 0, "N/A": 0 };
  const ratios: number[] = [];
  let deficitCount = 0;

  for (const finance of finances) {
    const { revenue, expenses } = getFinancialTotals(finance);
    const { grade } = getRevenueCoverageRating(revenue, expenses);
    gradeDistribution[grade as keyof typeof gradeDistribution]++;

    const coverage = getRevenueCoverage(revenue, expenses);
    if (coverage !== null) {
      ratios.push(coverage.expenseShare * 100);
      if (coverage.exceededRevenue) deficitCount++;
    }
  }

  ratios.sort((a, b) => a - b);
  const middle = Math.floor(ratios.length / 2);
  const medianExpenseToRevenue = ratios.length === 0 ? null :
    ratios.length % 2 === 0 ? ratios[middle - 1] / 2 + ratios[middle] / 2 : ratios[middle];

  return {
    institutionCount: finances.length,
    gradedCount: finances.length - gradeDistribution["N/A"],
    gradeDistribution,
    coverageCount: ratios.length,
    deficitCount,
    deficitPercent: ratios.length === 0 ? null : deficitCount / ratios.length * 100,
    medianExpenseToRevenue,
  };
}
