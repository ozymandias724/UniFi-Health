import { useQueryState } from "nuqs";
import { URL_PARAMS } from "../utils/applicationUrl";
import { comparisonUnitidsParser } from "./comparisonQueryParsers";

export function useInstitutionId() {
  const [unitids, setUnitids] = useQueryState(URL_PARAMS.unitids, comparisonUnitidsParser);
  const unitid = unitids[0] ?? null;

  function setUnitid(unitid: number | null) {
    void setUnitids(unitid === null ? null : [unitid]);
  }

  return { unitid, setUnitid };
}
