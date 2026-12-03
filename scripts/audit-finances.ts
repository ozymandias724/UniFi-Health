/**
 * Read-only coverage audit of the generated IPEDS finance summaries.
 * Run from the project root: node scripts/audit-finances.ts
 * Optionally specify a reporting year with --year YYYY.
 */
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { UniversityFinanceSummary } from "../src/types/finance.ts";
import { parseReportingYear } from "./utils/parseReportingYear.ts";

import {
  EXCLUDED_PARENT_CHILD_FLAGS,
  hasExcludedReportingFlag,
  isPotentialAdministrativeEntity,
} from "./utils/institutionEligibility.ts";

import { isRecord } from "./utils/validation.ts";

import { normalizeReportedValue } from "../src/utils/normalizeReportedValue.ts";
import { SUMMARY_FIELDS } from "../src/config/financeSummaryFields.ts";

const DEFAULT_PATH = `public/data/${parseReportingYear([])}/finances.json`;

const PAIRS = [
  ["Broad totals", "total_revenues_additions", "total_expenses_deductions"],
  ["Current totals", "rev_total_current", "exp_total_current"],
] as const satisfies readonly [
  string,
  keyof UniversityFinanceSummary,
  keyof UniversityFinanceSummary,
][];

type RecordRow = Record<string, unknown>;

function isPopulated(value: unknown): value is number {
  return normalizeReportedValue(value) !== null;
}

function isReportingForm(value: unknown): value is string | number {
  return (
    isPopulated(value) || (typeof value === "string" && value.trim().length > 0)
  );
}

function countBy(rows: RecordRow[], field: string): void {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = row[field];

    const populated =
      field === "reporting_form" ? isReportingForm(value) : isPopulated(value);

    const key = populated ? String(value) : "null / missing";

    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  console.table(
    [...counts.entries()]
      .sort(([a], [b]) =>
        a === "null / missing"
          ? 1
          : b === "null / missing"
            ? -1
            : a.localeCompare(b, undefined, { numeric: true }),
      )
      .map(([value, count]) => ({
        value,
        count,
        percent: percent(count, rows.length),
      })),
  );
}

function percent(n: number, total: number): string {
  return total === 0 ? "—" : `${((100 * n) / total).toFixed(1)}%`;
}

function coverage(rows: RecordRow[]): void {
  console.table(
    SUMMARY_FIELDS.map((field) => {
      const populated = rows.filter((row) =>
        field === "reporting_form"
          ? isReportingForm(row[field])
          : isPopulated(row[field]),
      ).length;
      const missingKey = rows.filter(
        (row) => !Object.hasOwn(row, field),
      ).length;
      return {
        field,
        populated,
        coverage: percent(populated, rows.length),
        "null / invalid": rows.length - populated - missingKey,
        "missing key": missingKey,
      };
    }),
  );
  console.log("Revenue/expense pairs (both fields populated):");
  console.table(
    PAIRS.map(([name, revenue, expense]) => {
      const both = rows.filter(
        (row) => isPopulated(row[revenue]) && isPopulated(row[expense]),
      ).length;
      return { pair: name, both, coverage: percent(both, rows.length) };
    }),
  );
}

function isRetained(row: RecordRow): boolean {
  return !hasExcludedReportingFlag(row.parent_child_flag) &&
    !isPotentialAdministrativeEntity(row.parent_child_flag, row.rep_fte);
}

function median(values: number[]): number | null {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function compareTotals(rows: RecordRow[]): void {
  const comparable = rows.flatMap((row) => {
    const broadRevenue = row.total_revenues_additions;
    const broadExpenses = row.total_expenses_deductions;
    const currentRevenue = row.rev_total_current;
    const currentExpenses = row.exp_total_current;
    if (
      !isPopulated(broadRevenue) ||
      !isPopulated(broadExpenses) ||
      !isPopulated(currentRevenue) ||
      !isPopulated(currentExpenses)
    )
      return [];
    return [
      {
        unitid: row.unitid,
        form: isReportingForm(row.reporting_form)
          ? String(row.reporting_form)
          : "unknown",
        broadRevenue,
        broadExpenses,
        currentRevenue,
        currentExpenses,
        broadBalance: broadRevenue - broadExpenses,
        currentBalance: currentRevenue - currentExpenses,
      },
    ];
  });

  function medianDifference(pairs: [number, number][]): string {
    const value = median(
      pairs.flatMap(([broad, current]) =>
        current === 0
          ? []
          : [(100 * Math.abs(broad - current)) / Math.abs(current)],
      ),
    );
    return value === null ? "—" : `${value.toFixed(2)}%`;
  }

  function summarize(group: typeof comparable, form: string) {
    return {
      form,
      comparable: group.length,
      identicalRevenue: group.filter((r) => r.broadRevenue === r.currentRevenue)
        .length,
      identicalExpenses: group.filter(
        (r) => r.broadExpenses === r.currentExpenses,
      ).length,
      identicalBoth: group.filter(
        (r) =>
          r.broadRevenue === r.currentRevenue &&
          r.broadExpenses === r.currentExpenses,
      ).length,
      medianRevenueDifference: medianDifference(
        group.map((r) => [r.broadRevenue, r.currentRevenue]),
      ),
      medianExpenseDifference: medianDifference(
        group.map((r) => [r.broadExpenses, r.currentExpenses]),
      ),
      surplusToDeficit: group.filter(
        (r) => r.broadBalance > 0 && r.currentBalance < 0,
      ).length,
      deficitToSurplus: group.filter(
        (r) => r.broadBalance < 0 && r.currentBalance > 0,
      ).length,
      breakEvenTransitions: group.filter(
        (r) => (r.broadBalance === 0) !== (r.currentBalance === 0),
      ).length,
    };
  }

  console.log("\n5. BROAD VS CURRENT TOTALS — RETAINED ENTRIES");
  console.log(
    `Comparable (all four values populated): ${comparable.length} / ${rows.length}`,
  );
  console.log(
    "Median absolute difference = |broad - current| / |current| × 100; zero current values omitted from the respective median.",
  );
  console.log(
    "Balance = revenue minus expenses; transitions are broad → current, not operating-margin or map-color classifications.",
  );
  const forms = [...new Set(comparable.map((r) => r.form))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
  console.table([
    summarize(comparable, "All"),
    ...forms.map((form) =>
      summarize(
        comparable.filter((r) => r.form === form),
        form,
      ),
    ),
  ]);

  console.log("\n6. ZERO AND NEGATIVE VALUES — RETAINED ENTRIES");
  console.table(
    PAIRS.flatMap(([, revenue, expenses]) =>
      [revenue, expenses].map((field) => ({
        field,
        zero: rows.filter((r) => r[field] === 0).length,
        negative: rows.filter((r) => {
          const value = r[field];
          return isPopulated(value) && value < 0;
        }).length,
        unavailable: rows.filter((r) => !isPopulated(r[field])).length,
      })),
    ),
  );

  console.log("\n7. LARGEST ABSOLUTE DISCREPANCIES — RETAINED ENTRIES");
  for (const metric of ["revenue", "expenses", "balance"] as const) {
    const ranked = comparable
      .map((r) => {
        const [broad, current] =
          metric === "revenue"
            ? [r.broadRevenue, r.currentRevenue]
            : metric === "expenses"
              ? [r.broadExpenses, r.currentExpenses]
              : [r.broadBalance, r.currentBalance];
        return {
          unitid: r.unitid,
          form: r.form,
          broad,
          current,
          difference: broad - current,
        };
      })
      .filter((r) => r.difference !== 0)
      .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));
    console.log(`Top 10 by absolute ${metric} difference (dollars):`);
    console.table(ranked.slice(0, 10));
  }
}

export async function auditFinances(path = DEFAULT_PATH): Promise<void> {
  const raw: unknown = JSON.parse(await readFile(path, "utf8"));
  if (!Array.isArray(raw) || !raw.every(isRecord)) {
    throw new Error("Expected finances.json to contain an array of objects.");
  }
  const rows: RecordRow[] = raw;
  const retained = rows.filter(isRetained);
  const excluded = rows.filter((row) => !isRetained(row));

  console.log(`\nFINANCE DATA AUDIT — ${path}`);
  console.log(`Total directory entries: ${rows.length}`);
  console.log("\n1. PARENT / CHILD CLASSIFICATIONS (raw IPEDS codes)");
  countBy(rows, "parent_child_flag");
  console.log(
    "Note: null/missing classification is NOT proof of an independent institution.",
  );

  console.log("\n2. COVERAGE — ALL DIRECTORY ENTRIES");
  coverage(rows);
  console.log(
    `\n3. REPORTING ELIGIBILITY CHECK: exclude administrative entities and flags ${EXCLUDED_PARENT_CHILD_FLAGS.join(", ")}`,
  );
  console.log(
    `Retained: ${retained.length} (${percent(retained.length, rows.length)})`,
  );
  console.log(
    `Excluded: ${excluded.length} (${percent(excluded.length, rows.length)})`,
  );
  console.log(
    "This reporting filter is a heuristic, not proof of independent institutions.",
  );
  console.log("\nCOVERAGE — RETAINED ENTRIES");
  coverage(retained);
  console.log("\nCOVERAGE — EXCLUDED ENTRIES");
  coverage(excluded);

  console.log("\n4. REPORTING FORM COUNTS — RETAINED ENTRIES");
  countBy(retained, "reporting_form");
  const forms = [...new Set(retained.map((row) => row.reporting_form))]
    .filter(isReportingForm)
    .sort((a, b) =>
      String(a).localeCompare(String(b), undefined, { numeric: true }),
    );
  console.log("\nREVENUE TOTAL COVERAGE BY REPORTING FORM (retained)");
  console.table(
    forms.map((form) => {
      const group = retained.filter((row) => row.reporting_form === form);
      const broad = group.filter((row) =>
        isPopulated(row.total_revenues_additions),
      ).length;
      const current = group.filter((row) =>
        isPopulated(row.rev_total_current),
      ).length;
      return {
        reporting_form: form,
        institutions: group.length,
        broad: `${broad} (${percent(broad, group.length)})`,
        current: `${current} (${percent(current, group.length)})`,
      };
    }),
  );
  const unknownForm = retained.filter(
    (row) => !isReportingForm(row.reporting_form),
  );
  if (unknownForm.length) {
    console.log(
      `Retained entries with null/missing reporting form: ${unknownForm.length}`,
    );
  }
  compareTotals(retained);

  console.log(
    "\nReminder: unmatched API records may appear as all-null summaries; the JSON does not identify them separately.",
  );
}
if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1])
) {
  async function main() {
    const year = parseReportingYear();
    const path = `public/data/${year}/finances.json`;

    await auditFinances(path);
  }

  main().catch((error: unknown) => {
    console.error("Finance audit failed:", error);
    process.exitCode = 1;
  });
}
