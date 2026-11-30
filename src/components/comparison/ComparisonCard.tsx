import { Link } from "react-router";
import type { ComparisonResult } from "../../types/comparison";
import RevenueCoverageDonut from "../financial-overview/RevenueCoverageDonut";

function ComparisonCard({ selection, university, finances }: ComparisonResult) {
  return (
    <article className="comparison-card">
      <p className="comparison-card-year">Reporting year: {selection.year}</p>

      {university.status === "loading" || university.status === "idle" ? (
        <p role="status">Loading university...</p>
      ) : university.status === "error" ? (
        <p role="alert">Unable to load university directory.</p>
      ) : university.data ? (
        <>
          <h2>{university.data.inst_name}</h2>

          <p>
            {university.data.city}, {university.data.state_abbr}
          </p>

          <p className="comparison-card-unitid">
            IPEDS ID: {university.data.unitid}
          </p>

          {finances.status === "loading" || finances.status === "idle" ? (
            <p role="status">Loading financial data...</p>
          ) : finances.status === "error" ? (
            <p role="alert">Unable to load financial data.</p>
          ) : finances.data ? (
            <RevenueCoverageDonut
              compact
              revenue={finances.data.rev_total_current ?? null}
              expenses={finances.data.exp_total_current ?? null}
            />
          ) : (
            <p>No financial data available.</p>
          )}

          <Link
            className="btn"
            data-variant="secondary"
            to={`/?unitid=${selection.unitid}&year=${selection.year}`}
          >
            View Financial Profile
          </Link>
        </>
      ) : (
        <p>
          Institution {selection.unitid} is unavailable for this reporting year.
        </p>
      )}
    </article>
  );
}

export default ComparisonCard;
