import { compareLink } from "../../utils/applicationUrl";
import { Link } from "react-router";
import type { ComparisonSelection } from "../../types/comparison";

export default function CompareInstitutionLink({ unitid, year }: ComparisonSelection) {
  return (
    <Link className="btn" data-variant="secondary" to={compareLink(unitid, year)}>
      Compare Institutions
    </Link>
  );
}
