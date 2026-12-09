import { parseSupportedYear } from "../utils/applicationUrl";
import { createParser, useQueryState } from "nuqs";
import { DEFAULT_YEAR, SUPPORTED_YEARS } from "../config/reportingYears";

export const reportingYearParser = createParser({
  parse: parseSupportedYear,
  serialize: (year) => String(year),
}).withDefault(DEFAULT_YEAR).withOptions({ history: "push", clearOnDefault: false });

export function useReportingYear() {
  const [year, setReportingYear] = useQueryState("year", reportingYearParser);

  function setYear(year: number) {
    const supportedYear = SUPPORTED_YEARS.find((value) => value === year);
    if (supportedYear !== undefined) {
      void setReportingYear(supportedYear);
    }
  }

  return { year, setYear };
}
