import { MAX_COMPARISON_SELECTIONS } from "../config/comparison.ts";

export function parseComparisonUnitids(value: string | null): number[] {
  const unitids = new Set<number>();
  for (const item of (value ?? "").split(",")) {
    if (!/^\d+$/.test(item)) continue;
    const unitid = Number(item);
    if (!Number.isSafeInteger(unitid) || unitid <= 0) continue;
    unitids.add(unitid);
    if (unitids.size >= MAX_COMPARISON_SELECTIONS) break;
  }
  return [...unitids];
}

// Prefer the multi-institution parameter; legacy links contain one ID only.
export function parseHistoricalUnitids(params: URLSearchParams): number[] {
  if (params.has("unitids")) return parseComparisonUnitids(params.get("unitids"));
  const legacy = params.get("unitid");
  return legacy !== null && /^\d+$/.test(legacy) ? parseComparisonUnitids(legacy) : [];
}
