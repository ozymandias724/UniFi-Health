import { createParser } from "nuqs";
import { SUPPORTED_YEARS } from "../config/reportingYears";

export const periodYearParser = createParser({
  parse: (value): number | null => SUPPORTED_YEARS.find((year) => year === Number(value)) ?? null,
  serialize: (value: number) => String(value),
});

export const reportingPeriodQueryParsers = { from: periodYearParser, to: periodYearParser };
