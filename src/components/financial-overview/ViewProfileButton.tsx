import { Link } from "react-router";
import type { ComparisonSelection } from "../../types/comparison";

export default function ViewProfileButton({ unitid, year }: ComparisonSelection) {
  return (
    <Link className="btn" data-variant="secondary" to={`/?unitid=${unitid}&year=${year}`}>
      View Profile <span aria-hidden="true">→</span>
    </Link>
  );
}
