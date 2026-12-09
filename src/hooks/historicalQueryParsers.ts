import { reportingPeriodQueryParsers } from "./reportingPeriodQueryParsers";
import { comparisonUnitidsParser } from "./comparisonQueryParsers";

export const historicalQueryParsers = {
  unitids: comparisonUnitidsParser,
  ...reportingPeriodQueryParsers,
};
