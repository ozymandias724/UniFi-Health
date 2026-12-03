import { test } from "node:test";
import assert from "node:assert/strict";
import { buildFinancialHistory, getHistoricalYears } from "../src/utils/buildFinancialHistory.ts";

test("historical preview contains at most four unique years in chronological order", () => {
  const years = [2024, 2018, 2023, 2022, 2021, 2024, 2020];
  assert.deepEqual(getHistoricalYears(years), [2021, 2022, 2023, 2024]);
  assert.equal(years[0], 2024);
  assert.deepEqual(getHistoricalYears([]), []);
  assert.deepEqual(getHistoricalYears([2023, 2021]), [2021, 2023]);
  assert.deepEqual(getHistoricalYears(), [2020, 2021, 2022, 2023]);
});

test("missing years remain gaps and current totals are used", () => {
  const rows = buildFinancialHistory([2022, 2020, 2021], {
    2020: { rev_total_current: 100, exp_total_current: 75 },
    2022: { rev_total_current: 0, exp_total_current: 20 },
  });
  const missingMetrics = { assets: null, liabilities: null, netAssets: null, liabilitiesAssetsRatio: null, fte: null, revenuePerFte: null, expensesPerFte: null };
  assert.deepEqual(rows, [
    { ...missingMetrics, year: 2020, revenue: 100, expenses: 75, balance: 25, ratio: 75, available: true },
    { ...missingMetrics, year: 2021, revenue: null, expenses: null, balance: null, ratio: null, available: false },
    { ...missingMetrics, year: 2022, revenue: 0, expenses: 20, balance: -20, ratio: null, available: true },
  ]);
});

test("signed totals are preserved but invalid ratios are unavailable", () => {
  const [negative, sentinel, overrun] = buildFinancialHistory([2020, 2021, 2022], {
    2020: { rev_total_current: -100, exp_total_current: 20 },
    2021: { rev_total_current: -2, exp_total_current: 0 },
    2022: { rev_total_current: 100, exp_total_current: 125 },
  });
  assert.equal(negative.balance, -120);
  assert.equal(negative.ratio, null);
  assert.equal(sentinel.revenue, null);
  assert.equal(sentinel.expenses, 0);
  assert.equal(sentinel.balance, null);
  assert.equal(overrun.ratio, 125);
  assert.equal(overrun.balance, -25);
});


test("calculates financial position and per-student metrics", () => {
  const [row] = buildFinancialHistory([2023], {
    2023: { rev_total_current: 1000, exp_total_current: 800, assets: 2000, liabilities: 500, rep_fte: 10 },
  });
  assert.equal(row.assets, 2000);
  assert.equal(row.liabilities, 500);
  assert.equal(row.netAssets, 1500);
  assert.equal(row.liabilitiesAssetsRatio, 25);
  assert.equal(row.fte, 10);
  assert.equal(row.revenuePerFte, 100);
  assert.equal(row.expensesPerFte, 80);
});

test("missing amounts and invalid denominators do not produce ratios", () => {
  const [missing, zero, negative] = buildFinancialHistory([2021, 2022, 2023], {
    2021: { assets: -2, liabilities: -3, rep_fte: -1 },
    2022: { assets: 0, liabilities: 10, rep_fte: 0, rev_total_current: 100, exp_total_current: 80 },
    2023: { assets: 100, liabilities: -10, rep_fte: -5 },
  });
  assert.equal(missing.assets, null);
  assert.equal(missing.liabilities, null);
  assert.equal(missing.netAssets, null);
  assert.equal(missing.fte, null);
  assert.equal(zero.netAssets, -10);
  assert.equal(zero.liabilitiesAssetsRatio, null);
  assert.equal(zero.revenuePerFte, null);
  assert.equal(zero.expensesPerFte, null);
  assert.equal(negative.liabilitiesAssetsRatio, null);
  assert.equal(negative.fte, null);
});
