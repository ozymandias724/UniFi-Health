import { getFinancialTotals } from "../../utils/getFinancialTotals.ts";
import { Link } from "react-router";
import type { ComparisonResult } from "../../types/comparison";
import RevenueCoverageDonut from "../financial-overview/RevenueCoverageDonut";

function ComparisonCard({ selection, university, finances }: ComparisonResult) {
  const institution = university.status === "success" ? university.data : null;

  return (
    <article className="comparison-card">
      <header className="comparison-card-header">
        <div className="comparison-card-identity">
          {institution ? (
            <>
              <h2>{institution.inst_name}</h2>
              <p>{institution.city}, {institution.state_abbr}</p>
            </>
          ) : <h2>Institution {selection.unitid}</h2>}
        </div>
        <p className="comparison-card-year" aria-label={`Reporting year: ${selection.year}`}>{selection.year}</p>
      </header>

      {university.status === "loading" || university.status === "idle" ? (
        <p role="status">Loading university...</p>
      ) : university.status === "error" ? (
        <p role="alert">Unable to load university directory.</p>
      ) : institution ? (
        <>
          {finances.status === "loading" || finances.status === "idle" ? (
            <p role="status">Loading financial data...</p>
          ) : finances.status === "error" ? (
            <p role="alert">Unable to load financial data.</p>
          ) : finances.data ? (
            <RevenueCoverageDonut comparison {...getFinancialTotals(finances.data)} />
          ) : (
            <p>No financial data available.</p>
          )}
          <footer className="comparison-card-footer">
            <Link className="btn" data-variant="secondary" to={`/?unitid=${selection.unitid}&year=${selection.year}`}
              aria-label={`View financial profile for ${institution.inst_name}, ${selection.year}`}>
              View Profile <span aria-hidden="true">→</span>
            </Link>
          </footer>
        </>
      ) : (
        <p>Institution {selection.unitid} is unavailable for this reporting year.</p>
      )}
    </article>
  );
}

export default ComparisonCard;
