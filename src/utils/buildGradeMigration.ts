import type { UniversityFinanceSummary } from "../types/finance.ts";
import { getFinancialTotals } from "./getFinancialTotals.ts";
import { getRevenueCoverageRating } from "./getFinanceColor.ts";

type MigrationRecord = Pick<UniversityFinanceSummary,
  "unitid" | "rev_total_current" | "exp_total_current">;
const grades = ["A", "B", "C", "D", "F"] as const;
type Grade = typeof grades[number];

function getGrade(record: MigrationRecord): Grade | undefined {
  const { revenue, expenses } = getFinancialTotals(record);
  const { grade } = getRevenueCoverageRating(revenue, expenses);
  return grades.find(value => value === grade);
}

// Each input represents one reporting year, with one record per UNITID.
export function buildGradeMigration(previous: readonly MigrationRecord[], current: readonly MigrationRecord[]) {
  const previousById = new Map(previous.map(record => [record.unitid, record]));
  const currentById = new Map(current.map(record => [record.unitid, record]));
  const transitionMatrix = Object.fromEntries(grades.map(from => [from,
    Object.fromEntries(grades.map(to => [to, 0]))])) as Record<Grade, Record<Grade, number>>;
  const improved: number[] = [];
  const unchanged: number[] = [];
  const declined: number[] = [];
  const unavailable: number[] = [];
  const previousOnly: number[] = [];
  const currentOnly: number[] = [];
  const changes: { unitid: number; from: Grade; to: Grade; steps: number }[] = [];

  for (const [unitid, before] of previousById) {
    const after = currentById.get(unitid);
    if (!after) {
      previousOnly.push(unitid);
      continue;
    }
    const from = getGrade(before);
    const to = getGrade(after);
    if (!from || !to) {
      unavailable.push(unitid);
      continue;
    }
    const steps = grades.indexOf(from) - grades.indexOf(to);
    transitionMatrix[from][to]++;
    changes.push({ unitid, from, to, steps });
    if (steps > 0) improved.push(unitid);
    else if (steps < 0) declined.push(unitid);
    else unchanged.push(unitid);
  }
  for (const unitid of currentById.keys()) {
    if (!previousById.has(unitid)) currentOnly.push(unitid);
  }
  return {
    matchedCount: changes.length + unavailable.length,
    gradedCount: changes.length,
    improved, unchanged, declined, unavailable, previousOnly, currentOnly,
    transitionMatrix, changes,
  };
}
