import { SUPPORTED_YEARS } from "../config/reportingYears.ts";

import { parseComparisonUnitids } from "./comparisonParams.ts";

export const URL_PARAMS = {
  year: "year", unitids: "unitids",
  from: "from", to: "to", migration: "migration", outcome: "outcome",
} as const;

type Param = keyof typeof URL_PARAMS;
type ParamValue = string | number | null;

function buildSearchParams(changes: Partial<Record<Param, ParamValue>>) {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) next.delete(key);
    else next.set(key, String(value));
  }
  return next;
}

export function parseSupportedYear(value: string | null): number | null {
  return SUPPORTED_YEARS.find(year => year === Number(value)) ?? null;
}

export function resolveReportingPeriod(start: number | null, end: number | null) {
  const first = Math.min(...SUPPORTED_YEARS);
  const last = Math.max(...SUPPORTED_YEARS);
  const from = SUPPORTED_YEARS.find(year => year === start) ?? first;
  const to = SUPPORTED_YEARS.find(year => year === end) ?? last;
  return from < to ? { startYear: from, endYear: to } : { startYear: first, endYear: last };
}

function applicationLink(path: string, changes: Partial<Record<Param, ParamValue>>) {
  const search = buildSearchParams(changes).toString();
  return search ? `${path}?${search}` : path;
}

export const profileLink = (unitid: number, year: number) => applicationLink("/", { unitids: String(unitid), year });
export const mapLink = (unitid: number, year: number) => applicationLink("/map-view", { unitids: String(unitid), year });
export const compareLink = (unitid: number, year: number) => applicationLink("/compare", { year, unitids: String(unitid) });
export const historyLink = (unitid: number, from?: number, to?: number) => applicationLink("/history", { unitids: String(unitid), from: from ?? null, to: to ?? null });

// Header navigation preserves the first selection for single-institution pages.
// Compare continues to open without a selection.
export function navigationLink(path: "/" | "/map-view" | "/compare", params: URLSearchParams) {
  const [unitid] = parseComparisonUnitids(params.get(URL_PARAMS.unitids));
  return applicationLink(path, { unitids: path === "/compare" || unitid === undefined ? null : String(unitid), year: params.get(URL_PARAMS.year) });
}
