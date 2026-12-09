import { createParser } from "nuqs";
import { reportingPeriodQueryParsers } from "./reportingPeriodQueryParsers";
import { parseComparisonUnitids } from "../utils/comparisonParams";
import { optionalComparisonUnitidsParser } from "./comparisonQueryParsers";

const legacyUnitidParser = createParser({
  parse: (value) => /^\d+$/.test(value) ? parseComparisonUnitids(value)[0] ?? null : null,
  serialize: (value: number) => String(value),
});

export const historicalQueryParsers = {
  unitids: optionalComparisonUnitidsParser,
  unitid: legacyUnitidParser,
  ...reportingPeriodQueryParsers,
};
