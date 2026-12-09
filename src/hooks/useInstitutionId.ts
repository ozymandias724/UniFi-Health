import { createParser, useQueryState } from "nuqs";
import { parseInstitutionIdValue, URL_PARAMS } from "../utils/applicationUrl";

const institutionIdParser = createParser({
  parse: parseInstitutionIdValue,
  serialize: (unitid: number) => String(unitid),
}).withOptions({ history: "push" });

export function useInstitutionId() {
  const [unitid, setInstitutionId] = useQueryState(URL_PARAMS.unitid, institutionIdParser);

  function setUnitid(unitid: number | null) {
    void setInstitutionId(unitid);
  }

  return { unitid, setUnitid };
}
