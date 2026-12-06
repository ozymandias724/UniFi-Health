/** Read-only audit. Run from project root; optionally pass reporting years. */
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { SUPPORTED_YEARS } from "../src/config/reportingYears.ts";
import type { UniversityFinanceSummary } from "../src/types/finance.ts";
import { buildSectorSummary } from "../src/utils/buildSectorSummary.ts";
import { buildGradeMigration } from "../src/utils/buildGradeMigration.ts";

const percent = (value: number | null) => value === null ? "N/A" : `${value.toFixed(2)}%`;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

async function main() {
  const args = process.argv.slice(2);
  const years = [...new Set(args.length ? args.map(Number) : SUPPORTED_YEARS)].sort((a, b) => a - b);
  for (const year of years) {
    assert(SUPPORTED_YEARS.some(supported => supported === year), `Unsupported reporting year: ${year}`);
  }
  const annual = [];
  const migrations = [];
  let previous: { year: number; records: UniversityFinanceSummary[] } | undefined;
  for (const year of years) {
    const path = `public/data/${year}/finances.json`;
    const records: UniversityFinanceSummary[] = JSON.parse(await readFile(path, "utf8"));
    assert(Array.isArray(records), `${path}: expected an array`);
    assert(records.every(record => Number.isInteger(record.unitid) && record.year === year), `${path}: invalid UNITID or year`);
    assert.equal(new Set(records.map(record => record.unitid)).size, records.length, `${path}: duplicate UNITID`);
    const summary = buildSectorSummary(records);
    assert.equal(sum(Object.values(summary.gradeDistribution)), records.length);
    assert.equal(summary.gradedCount + summary.gradeDistribution["N/A"], records.length);
    assert(summary.deficitCount <= summary.coverageCount && summary.coverageCount <= records.length);
    annual.push({ year, institutions: summary.institutionCount, ...summary.gradeDistribution,
      coverage: summary.coverageCount, deficit: summary.deficitCount,
      deficitPercent: percent(summary.deficitPercent), medianRatio: percent(summary.medianExpenseToRevenue) });
    if (previous && previous.year === year - 1) {
      const migration = buildGradeMigration(previous.records, records);
      const { improved, unchanged, declined, unavailable, previousOnly, currentOnly, matchedCount, gradedCount, transitionMatrix } = migration;
      assert.equal(improved.length + unchanged.length + declined.length, gradedCount);
      assert.equal(gradedCount + unavailable.length, matchedCount);
      assert.equal(matchedCount + previousOnly.length, previous.records.length);
      assert.equal(matchedCount + currentOnly.length, records.length);
      assert.equal(sum(Object.values(transitionMatrix).flatMap(row => Object.values(row))), gradedCount);
      migrations.push({ period: `${previous.year}–${year}`, matched: matchedCount, graded: gradedCount,
        improved: improved.length, unchanged: unchanged.length, declined: declined.length,
        unavailable: unavailable.length, previousOnly: previousOnly.length, currentOnly: currentOnly.length });
    }
    previous = { year, records };
  }
  console.log("Annual revenue coverage summaries");
  console.table(annual);
  console.log("Adjacent-year grade migration");
  console.table(migrations);
  console.log("All consistency checks passed.");
}

main().catch(error => {
  console.error("Sector audit failed:", error);
  process.exitCode = 1;
});
