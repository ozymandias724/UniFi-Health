import { test } from "node:test";
import assert from "node:assert/strict";
import { adaptiveChartDomain } from "../src/utils/adaptiveChartDomain.ts";

test("historical totals use a padded nonzero domain", () => {
  assert.deepEqual(adaptiveChartDomain([120e6, 161.6e6]), [100e6, 180e6]);
});
test("flat and nearly flat series retain breathing room", () => {
  assert.deepEqual(adaptiveChartDomain([100, 100]), [95, 105]);
  const [min, max] = adaptiveChartDomain([100000, 100001]);
  assert.ok(max - min >= 10000);
});
test("ratio domains include the 100 percent reference", () => {
  for (const range of [[70, 80], [120, 130]] as [number, number][]) {
    const [min, max] = adaptiveChartDomain(range, 100);
    assert.ok(min < 100 && max > 100 && min <= range[0] && max >= range[1]);
  }
});
test("signed domains preserve negative values and zero references", () => {
  const [min, max] = adaptiveChartDomain([-30, -20], 0);
  assert.ok(min < -30 && max > 0);
  assert.ok(adaptiveChartDomain([-20, 30])[0] < -20);
});
test("zero and invalid ranges have finite usable domains", () => {
  assert.deepEqual(adaptiveChartDomain([0, 0]), [0, 1]);
  assert.deepEqual(adaptiveChartDomain([Infinity, -Infinity]), [0, 1]);
});
