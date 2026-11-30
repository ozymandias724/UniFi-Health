import type { University } from "./university";
import type { UniversityFinanceSummary } from "./finance";
import type { DataResult } from "./dataResult";

export interface ComparisonSelection {
  unitid: number;
  year: number;
}

export interface ComparisonResult {
  selection: ComparisonSelection;
  university: DataResult<University | null>;
  finances: DataResult<UniversityFinanceSummary | null>;
}
