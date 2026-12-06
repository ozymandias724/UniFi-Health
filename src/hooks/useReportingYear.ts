import { parseReportingYear, updateUrlParams } from "../utils/applicationUrl";
import { useSearchParams } from "react-router";
import { SUPPORTED_YEARS } from "../config/reportingYears";

export function useReportingYear() {
  const [searchParams, setSearchParams] = useSearchParams();

  const year = parseReportingYear(searchParams);

  function setYear(year: number) {
    if (!SUPPORTED_YEARS.some((supportedYear) => supportedYear === year)) {
      return;
    }

    setSearchParams(previous => updateUrlParams(previous, { year }));
  }

  return { year, setYear };
}
