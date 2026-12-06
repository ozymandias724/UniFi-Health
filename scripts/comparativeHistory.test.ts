import { test } from "node:test";
import assert from "node:assert/strict";
import { buildFinancialHistory } from "../src/utils/buildFinancialHistory.ts";
import { buildComparativeHistory, getMissingReportingYears } from "../src/utils/buildComparativeHistory.ts";

const histories = new Map([
  [100, buildFinancialHistory([2022, 2023], { 2022: { rev_total_current: 100, exp_total_current: 80 }, 2023: { rev_total_current: 0 } })],
  [200, buildFinancialHistory([2022, 2023], { 2023: { rev_total_current: 200, exp_total_current: 100 } })],
]);

test("aligns institutions by year and preserves missing records and zero", () => {
  assert.deepEqual(buildComparativeHistory([2023, 2022, 2022], histories, "revenue"), [
    { year: 2022, 100: 100, 200: null },
    { year: 2023, 100: 0, 200: 200 },
  ]);
});
test("uses existing derived metrics and preserves unavailable values", () => {
  assert.deepEqual(buildComparativeHistory([2022, 2023], histories, "ratio"), [
    { year: 2022, 100: 80, 200: null },
    { year: 2023, 100: null, 200: 50 },
  ]);
});
test("retains requested years outside available history", () => {
  assert.deepEqual(buildComparativeHistory([2021], histories, "assets"), [{ year: 2021, 100: null, 200: null }]);
});
test("handles empty selections and periods", () => {
  assert.deepEqual(buildComparativeHistory([2022], new Map(), "revenue"), [{ year: 2022 }]);
  assert.deepEqual(buildComparativeHistory([], histories, "revenue"), []);
});

test("distinguishes missing reports from pending and failed requests", () => {
  const rows = buildFinancialHistory([2020, 2021, 2022, 2023], { 2023: {} });
  assert.deepEqual(getMissingReportingYears(rows, [2020], [2021]), [2022]);
});
test("missing reports are institution-specific", () => {
  assert.deepEqual(getMissingReportingYears(histories.get(100)!, [], []), []);
  assert.deepEqual(getMissingReportingYears(histories.get(200)!, [], []), [2022]);
});
