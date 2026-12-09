import { createParser } from "nuqs";
import { parseComparisonUnitids } from "../utils/comparisonParams";

export const optionalComparisonUnitidsParser = createParser({
  parse: parseComparisonUnitids,
  serialize: (unitids: number[]) => unitids.join(","),
  eq: (a, b) => a.length === b.length && a.every((id, index) => id === b[index]),
}).withOptions({ history: "push" });

export const comparisonUnitidsParser = optionalComparisonUnitidsParser.withDefault([]);
