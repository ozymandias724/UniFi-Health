import { profileLink } from "../../utils/applicationUrl";
import { Building2 } from "lucide-react";
import { Link } from "react-router";
import type { ComparisonSelection } from "../../types/comparison";

export default function ViewProfileButton({ unitid, year }: ComparisonSelection) {
  return (
    <Link className="btn" data-variant="secondary" to={profileLink(unitid, year)}>
      <Building2 size={16} aria-hidden="true" /> View Profile
    </Link>
  );
}
