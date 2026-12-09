import { DEFAULT_YEAR, SUPPORTED_YEARS } from "../config/reportingYears.ts";

export const URL_PARAMS = {
  year: "year", unitid: "unitid", unitids: "unitids",
  from: "from", to: "to", migration: "migration", outcome: "outcome",
} as const;

type Param = keyof typeof URL_PARAMS;
type ParamValue = string | number | null;

export function updateUrlParams(previous: URLSearchParams, changes: Partial<Record<Param, ParamValue>>) {
  const next = new URLSearchParams(previous);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) next.delete(key);
    else next.set(key, String(value));
  }
  return next;
}

export function parseReportingYear(params: URLSearchParams) {
  return SUPPORTED_YEARS.find(year => year === Number(params.get(URL_PARAMS.year))) ?? DEFAULT_YEAR;
}

export function parseReportingPeriod(params: URLSearchParams) {
  return resolveReportingPeriod(
    SUPPORTED_YEARS.find(year => year === Number(params.get(URL_PARAMS.from))) ?? null,
    SUPPORTED_YEARS.find(year => year === Number(params.get(URL_PARAMS.to))) ?? null,
  );
}

export function resolveReportingPeriod(start: number | null, end: number | null) {
  const first = Math.min(...SUPPORTED_YEARS);
  const last = Math.max(...SUPPORTED_YEARS);
  const from = SUPPORTED_YEARS.find(year => year === start) ?? first;
  const to = SUPPORTED_YEARS.find(year => year === end) ?? last;
  return from < to ? { startYear: from, endYear: to } : { startYear: first, endYear: last };
}

export function parseInstitutionId(params: URLSearchParams): number | null {
  return parseInstitutionIdValue(params.get(URL_PARAMS.unitid));
}

export function parseInstitutionIdValue(value: string | null): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function applicationLink(path: string, changes: Partial<Record<Param, ParamValue>>) {
  const search = updateUrlParams(new URLSearchParams(), changes).toString();
  return search ? `${path}?${search}` : path;
}

export const profileLink = (unitid: number, year: number) => applicationLink("/", { unitid, year });
export const mapLink = (unitid: number, year: number) => applicationLink("/map-view", { unitid, year });
export const compareLink = (unitid: number, year: number) => applicationLink("/compare", { year, unitids: String(unitid) });
export const historyLink = (unitid: number, from?: number, to?: number) => applicationLink("/history", { unitid, from: from ?? null, to: to ?? null });

// Header navigation intentionally carries only the shared single-institution context.
export function navigationLink(path: "/" | "/map-view" | "/compare", params: URLSearchParams) {
  return applicationLink(path, { unitid: path === "/compare" ? null : params.get(URL_PARAMS.unitid), year: params.get(URL_PARAMS.year) });
}
