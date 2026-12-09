import { parseSupportedYear } from "../utils/applicationUrl";
import { createParser } from "nuqs";

export const periodYearParser = createParser({
  parse: parseSupportedYear,
  serialize: (value: number) => String(value),
});

export const reportingPeriodQueryParsers = { from: periodYearParser, to: periodYearParser };
