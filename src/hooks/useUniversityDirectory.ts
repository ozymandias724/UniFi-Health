import { useAnnualData } from "./useAnnualData";
import { fetchUniversityDirectory } from "../services/universityData";

import type { University } from "../types/university";
import type { DataResult } from "../types/dataResult";

export function useUniversityDirectory(year: number): DataResult<University[]> {
  const results = useAnnualData([year], "directory", fetchUniversityDirectory);

  return results[year] ?? { status: "loading" };
}
