import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveReportingPeriod, parseSupportedYear, profileLink, mapLink, historyLink, compareLink, navigationLink } from "../src/utils/applicationUrl.ts";
import { parseComparisonUnitids } from "../src/utils/comparisonParams.ts";
import { SUPPORTED_YEARS } from "../src/config/reportingYears.ts";
const full = { startYear: Math.min(...SUPPORTED_YEARS), endYear: Math.max(...SUPPORTED_YEARS) };
test("reporting period defaults and invalid ranges", () => {
  for (const [from, to] of [[null, null], [2023, 2022], [2022, 2022], [9999, 9999]]) assert.deepEqual(resolveReportingPeriod(from, to), full);
  assert.deepEqual(resolveReportingPeriod(2020, 2022), { startYear: 2020, endYear: 2022 });
});
test("year parsing", () => {
  for (const value of [null, "bad", "9999"]) assert.equal(parseSupportedYear(value), null);
  assert.equal(parseSupportedYear("2022"), 2022);
});
test("links retain route contracts", () => {
  assert.equal(profileLink(123, 2023), "/?unitids=123&year=2023");
  assert.equal(mapLink(123, 2023), "/map-view?unitids=123&year=2023");
  assert.equal(compareLink(123, 2023), "/compare?year=2023&unitids=123");
  assert.equal(navigationLink("/compare", new URLSearchParams("unitids=123&year=2023&from=2020")), "/compare?year=2023");
});
test("header navigation uses the first valid institution for single-institution pages", () => {
  const params = new URLSearchParams("unitids=bad,123,456&year=2023");
  assert.equal(navigationLink("/", params), "/?unitids=123&year=2023");
  assert.equal(navigationLink("/map-view", params), "/map-view?unitids=123&year=2023");
  assert.equal(navigationLink("/", new URLSearchParams("unitids=bad")), "/");
});
test("history links use the shared multi-institution parameter", () => {
  assert.equal(historyLink(123), "/history?unitids=123");
  assert.equal(historyLink(123, 2020, 2023), "/history?unitids=123&from=2020&to=2023");
  const params = new URLSearchParams(historyLink(123).split("?")[1]);
  assert.deepEqual(parseComparisonUnitids(params.get("unitids")), [123]);
  assert.equal(params.has("unitid"), false);
});
