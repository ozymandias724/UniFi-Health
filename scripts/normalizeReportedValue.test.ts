import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeReportedValue } from "../src/utils/normalizeReportedValue.ts";
import { buildFinanceChartRow } from "../src/utils/buildFinanceChartRow.ts";
import { buildFinancialHistory } from "../src/utils/buildFinancialHistory.ts";
import type { FinanceRecord } from "../src/types/finance.ts";

test("normalizes unavailable reported values and preserves other signed amounts", () => {
  for (const value of [
    null,
    undefined,
    -1,
    -2,
    -3,
    NaN,
    Infinity,
    -Infinity,
    "100",
  ]) {
    assert.equal(normalizeReportedValue(value), null);
  }
  for (const value of [0, 100, -4, -100]) {
    assert.equal(normalizeReportedValue(value), value);
  }
});

test("comparison and historical charts agree on unavailable reported metrics", () => {
  for (const value of [-1, -2, -3, NaN, Infinity, 0, -100, 100]) {
    const record = {
      unitid: 123,
      year: 2023,
      assets: value,
      liabilities: value,
      rep_fte: value,
    } as unknown as FinanceRecord;
    const comparison = buildFinanceChartRow("Example", record);
    const [history] = buildFinancialHistory([2023], { 2023: record });
    assert.equal(comparison.assets, history.assets);
    assert.equal(comparison.liabilities, history.liabilities);
    assert.equal(comparison.fte, history.fte);
  }
});

test("calculated negative balances and net assets are not treated as missing codes", () => {
  const [row] = buildFinancialHistory([2023], {
    2023: {
      rev_total_current: 100,
      exp_total_current: 101,
      assets: 100,
      liabilities: 103,
    },
  });
  assert.equal(row.balance, -1);
  assert.equal(row.netAssets, -3);
});
