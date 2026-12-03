import assert from "node:assert/strict";
import { test } from "node:test";
import { getNetAssets, getLiabilitiesAssetsRatio, getAmountPerFte, getRevenueBalance } from "../src/utils/financialCalculations.ts";

test("net assets preserve signed amounts and zero", () => {
  assert.equal(getNetAssets(100, 40), 60);
  assert.equal(getNetAssets(40, 41), -1);
  assert.equal(getNetAssets(0, 0), 0);
});

test("liabilities-to-assets ratio returns a percentage with valid inputs", () => {
  assert.equal(getLiabilitiesAssetsRatio(40, 100), 40);
  assert.equal(getLiabilitiesAssetsRatio(120, 100), 120);
  assert.equal(getLiabilitiesAssetsRatio(0, 100), 0);
  assert.equal(getLiabilitiesAssetsRatio(-10, 100), null);
  assert.equal(getLiabilitiesAssetsRatio(10, 0), null);
  assert.equal(getLiabilitiesAssetsRatio(10, -100), null);
});

test("per-FTE amounts preserve signed amounts and require positive enrollment", () => {
  assert.equal(getAmountPerFte(100, 10), 10);
  assert.equal(getAmountPerFte(-10, 10), -1);
  assert.equal(getAmountPerFte(0, 10), 0);
  assert.equal(getAmountPerFte(100, 0), null);
  assert.equal(getAmountPerFte(100, -10), null);
});

test("revenue balance preserves deficits and zero", () => {
  assert.equal(getRevenueBalance(100, 101), -1);
  assert.equal(getRevenueBalance(100, 100), 0);
  assert.equal(getRevenueBalance(100, 40), 60);
});

test("all calculations reject missing and nonfinite inputs", () => {
  for (const calculate of [getNetAssets, getLiabilitiesAssetsRatio, getAmountPerFte, getRevenueBalance]) {
    for (const invalid of [null, NaN, Infinity, -Infinity]) {
      assert.equal(calculate(invalid, 100), null);
      assert.equal(calculate(100, invalid), null);
    }
  }
});

test("all calculations reject overflow", () => {
  assert.equal(getNetAssets(Number.MAX_VALUE, -Number.MAX_VALUE), null);
  assert.equal(getRevenueBalance(Number.MAX_VALUE, -Number.MAX_VALUE), null);
  assert.equal(getLiabilitiesAssetsRatio(Number.MAX_VALUE, Number.MIN_VALUE), null);
  assert.equal(getAmountPerFte(Number.MAX_VALUE, Number.MIN_VALUE), null);
});
