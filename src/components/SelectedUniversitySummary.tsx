import { Link } from "react-router";
import type { University } from "../types/university";
import AddToCompareButton from "./comparison/AddToCompareButton";

interface SelectedUniversitySummaryProps {
  university: University;
  year: number;
}

function SelectedUniversitySummary({
  university,
  year,
}: SelectedUniversitySummaryProps) {
  return (
    <section className="selected-university">
      <div className="container">
        <p>Selected University:</p>
        <h2>{university.inst_name}</h2>
        <p>
          {university.city}, {university.state_abbr}
        </p>
        <p>IPEDS ID: {university.unitid}</p>
        <div className="university-actions">
          <Link
            className="btn"
            data-variant="secondary"
            to={`/map-view?unitid=${university.unitid}&year=${year}`}
          >
            View on Map
          </Link>
          <AddToCompareButton unitid={university.unitid} year={year} />
        </div>
      </div>
    </section>
  );
}

export default SelectedUniversitySummary;
