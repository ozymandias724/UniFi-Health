import assert from "node:assert/strict";
import { test } from "node:test";
import { parseReportingPeriod, parseReportingYear, parseInstitutionId, updateUrlParams, profileLink, historyLink, compareLink, navigationLink } from "../src/utils/applicationUrl.ts";
import { DEFAULT_YEAR, SUPPORTED_YEARS } from "../src/config/reportingYears.ts";
const params = (s = "") => new URLSearchParams(s);
const full = { startYear: Math.min(...SUPPORTED_YEARS), endYear: Math.max(...SUPPORTED_YEARS) };
test("reporting period defaults and invalid ranges", () => {
  for (const s of ["", "from=2023&to=2022", "from=2022&to=2022", "from=bad&to=bad"]) assert.deepEqual(parseReportingPeriod(params(s)), full);
  assert.deepEqual(parseReportingPeriod(params("from=2020&to=2022")), { startYear: 2020, endYear: 2022 });
});
test("year and institution parsing", () => {
  assert.equal(parseReportingYear(params("year=bad")), DEFAULT_YEAR);
  assert.equal(parseReportingYear(params("year=2022")), 2022);
  assert.equal(parseInstitutionId(params("unitid=123")), 123);
  assert.equal(parseInstitutionId(params("unitid=-1")), null);
});
test("updates preserve unrelated parameters without mutation", () => {
  const previous = params("year=2023&unitid=123&extra=1");
  assert.equal(updateUrlParams(previous, { unitid: null, unitids: "123,456" }).toString(), "year=2023&extra=1&unitids=123%2C456");
  assert.equal(previous.get("unitid"), "123");
});
test("links retain existing route contracts", () => {
  assert.equal(profileLink(123, 2023), "/?unitid=123&year=2023");
  assert.equal(historyLink(123), "/history?unitid=123");
  assert.equal(historyLink(123, 2020, 2023), "/history?unitid=123&from=2020&to=2023");
  assert.equal(compareLink(123, 2023), "/compare?year=2023&unitids=123");
  assert.equal(navigationLink("/compare", params("unitid=123&year=2023&from=2020")), "/compare?year=2023");
});
