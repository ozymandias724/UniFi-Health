import assert from "node:assert/strict";
import { test } from "node:test";

import {
  hasExcludedReportingFlag,
  isPotentialAdministrativeEntity,
} from "./utils/institutionEligibility.ts";

test("identifies excluded parent-child reporting flags", () => {
  for (const flag of [2, 3, 4, 5, 6]) {
    assert.equal(hasExcludedReportingFlag(flag), true);
  }
});

test("does not exclude parent or unclassified institutions", () => {
  for (const flag of [1, null, undefined]) {
    assert.equal(hasExcludedReportingFlag(flag), false);
  }
});

test("does not coerce invalid reporting flag values", () => {
  for (const flag of ["2", "3", true, {}, NaN]) {
    assert.equal(hasExcludedReportingFlag(flag), false);
  }
});

test("identifies parent institutions without reported enrollment", () => {
  assert.equal(isPotentialAdministrativeEntity(1, null), true);
});

test("retains parents with reported enrollment and unclassified institutions", () => {
  for (const [flag, fte] of [
    [1, 30000],
    [1, 0],
    [null, null],
    [null, 5000],
    [2, null],
  ]) {
    assert.equal(isPotentialAdministrativeEntity(flag, fte), false);
  }
});

test("does not coerce missing or invalid administrative entity inputs", () => {
  assert.equal(isPotentialAdministrativeEntity("1", null), false);
  assert.equal(isPotentialAdministrativeEntity(1, undefined), false);
  assert.equal(isPotentialAdministrativeEntity(1, "null"), false);
});
