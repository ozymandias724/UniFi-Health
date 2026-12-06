/*
 * University data access. The directory, variable
 * metadata, and map summaries are static JSON served from Vite's base URL.
 * Detailed Explorer records are fetched from the Education Data Portal API.
 *
 * Nullable fields represent unavailable values; callers decide how to render
 * or exclude them. Request failures reject; callers manage request state.
 */
import type {
  FinanceRecord,
  UniversityFinanceSummary,
} from "../types/finance.ts";
import type { University } from "../types/university.ts";
import type { VariableMetadata } from "../types/metadata.ts";

import { DEFAULT_YEAR } from "../config/reportingYears.ts";
import { fetchJson, fetchJsonArray } from "../utils/fetchJson.ts";

function getDataUrl() {
  return `${import.meta.env.BASE_URL}data`;
}

export function fetchFinanceSummaries(
  year: number = DEFAULT_YEAR,
  signal?: AbortSignal,
): Promise<UniversityFinanceSummary[]> {
  return fetchJsonArray<UniversityFinanceSummary>(
    `${getDataUrl()}/${year}/finances.json`,
    "Failed to load financial summaries",
    signal,
  );
}

export function fetchUniversityDirectory(
  year: number = DEFAULT_YEAR,
  signal?: AbortSignal,
): Promise<University[]> {
  return fetchJsonArray<University>(
    `${getDataUrl()}/${year}/universities.json`,
    "Failed to load university directory",
    signal,
  );
}

export function fetchVariableMetadata(
  signal?: AbortSignal,
): Promise<Record<string, VariableMetadata>> {
  return fetchJson<Record<string, VariableMetadata>>(
    `${getDataUrl()}/variables.json`,
    "Failed to load variable metadata",
    signal,
  );
}

export async function fetchUniversityFinances(
  unitid: number,
  year: number,
  signal?: AbortSignal,
): Promise<FinanceRecord | null> {
  const url = new URL(
    `https://educationdata.urban.org/api/v1/college-university/ipeds/finance/${year}/`,
  );

  url.searchParams.set("unitid", String(unitid));

  const data = await fetchJson<{ results: FinanceRecord[] }>(
    url,
    "Finance API error",
    signal,
  );

  if (!Array.isArray(data?.results)) {
    throw new Error("Finance API returned an invalid response.");
  }

  if (data.results.length === 0) return null;

  const record = data.results[0];
  if (record?.unitid !== unitid || record.year !== year) {
    throw new Error("Finance API returned an unexpected record.");
  }

  return record;
}
