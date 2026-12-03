import { Link } from "react-router";
import { useFinancialHistory } from "../../hooks/useFinancialHistory";
import FinancialPerformanceHistory from "./FinancialPerformanceHistory";

function FinancialHistory({ unitid }: { unitid: number }) {
  const { years, rows, loadingYears, failedYears, missingYears } = useFinancialHistory(unitid);
  const range = years.length > 1 ? `${years[0]}–${years[years.length - 1]}` : String(years[0] ?? "");
  return (
    <section className="financial-history" aria-labelledby="financial-history-heading">
      <header className="financial-history-preview-header">
        <div>
          <h2 id="financial-history-heading">Recent Financial History</h2>
          <p>Reporting years {range}. Explore changes in reported revenue and expenses over time.</p>
        </div>
        <Link className="btn" data-variant="secondary" to={`/history?unitid=${unitid}`}>
          Explore full history
        </Link>
      </header>
      {loadingYears.length > 0 ? <p role="status">Loading recent financial history…</p> : (
        <>
          {failedYears.length > 0 && <p role="status">Unable to load reporting years: {failedYears.join(", ")}.</p>}
          {missingYears.length > 0 && <p>No published financial summary for {missingYears.join(", ")}.</p>}
          <FinancialPerformanceHistory rows={rows} />
        </>
      )}
    </section>
  );
}

export default FinancialHistory;
