import type { University } from "./university.ts";
import type { UniversityFinanceSummary } from "./finance.ts";
import type { DataResult } from "./dataResult.ts";

export interface ComparisonSelection {
  unitid: number;
  year: number;
}

export interface ComparisonResult {
  selection: ComparisonSelection;
  university: DataResult<University | null>;
  finances: DataResult<UniversityFinanceSummary | null>;
}
