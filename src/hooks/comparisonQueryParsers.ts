import { createParser } from "nuqs";
import { parseComparisonUnitids } from "../utils/comparisonParams";

export const comparisonUnitidsParser = createParser({
  parse: parseComparisonUnitids,
  serialize: (unitids: number[]) => unitids.join(","),
  eq: (a, b) => a.length === b.length && a.every((id, index) => id === b[index]),
}).withDefault([]).withOptions({ history: "push" });
