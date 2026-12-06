import FinancialPositionHistory from "./FinancialPositionHistory";
import InstitutionalScaleHistory from "./InstitutionalScaleHistory";
import FinancialPerformanceHistory from "./FinancialPerformanceHistory";
import type { buildFinancialHistory } from "../../utils/buildFinancialHistory";

interface IndividualHistoryProps {
  rows: ReturnType<typeof buildFinancialHistory>;
  startYear: number;
  endYear: number;
  loadingYears: number[];
  failedYears: number[];
  missingYears: number[];
  institutionName: string;
}

function IndividualHistory({
  rows,
  startYear,
  endYear,
  loadingYears,
  failedYears,
  missingYears,
  institutionName,
}: IndividualHistoryProps) {
  return (
    <>
      <section
        className="financial-history"
        aria-labelledby="historical-performance-heading"
      >
        <header>
          <h2 id="historical-performance-heading">Financial Performance</h2>
          <p>
            Reporting years {startYear}–{endYear}.
          </p>
        </header>
        {loadingYears.length > 0 ? (
          <p role="status">Loading financial history…</p>
        ) : (
          <>
            {failedYears.length > 0 && (
              <p role="status">
                Unable to load reporting years: {failedYears.join(", ")}.
              </p>
            )}
            {missingYears.length > 0 && (
              <p>
                {institutionName}: No published financial summary for {missingYears.join(", ")}.
              </p>
            )}
            <FinancialPerformanceHistory rows={rows} />
          </>
        )}
      </section>
      {loadingYears.length === 0 && (
        <>
          <section
            className="financial-history"
            aria-labelledby="historical-position-heading"
          >
            <h2 id="historical-position-heading">Financial Position</h2>
            <FinancialPositionHistory rows={rows} />
          </section>
          <section
            className="financial-history"
            aria-labelledby="historical-scale-heading"
          >
            <h2 id="historical-scale-heading">Institutional Scale</h2>
            <InstitutionalScaleHistory rows={rows} />
          </section>
        </>
      )}
    </>
  );
}

export default IndividualHistory;
