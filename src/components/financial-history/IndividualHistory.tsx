import FinancialPositionHistory from "./FinancialPositionHistory";
import InstitutionalScaleHistory from "./InstitutionalScaleHistory";
import FinancialPerformanceHistory from "./FinancialPerformanceHistory";
import type { buildFinancialHistory } from "../../utils/buildFinancialHistory";

interface IndividualHistoryProps {
  section: "overview" | "performance" | "position" | "scale";
  rows: ReturnType<typeof buildFinancialHistory>;
  startYear: number;
  endYear: number;
  loadingYears: number[];
  failedYears: number[];
  missingYears: number[];
  institutionName: string;
}

function IndividualHistory({
  section,
  rows,
  startYear,
  endYear,
  loadingYears,
  failedYears,
  missingYears,
  institutionName,
}: IndividualHistoryProps) {
  const sections = [
    { id: "performance", title: "Financial Performance", content: <FinancialPerformanceHistory rows={rows} /> },
    { id: "position", title: "Financial Position", content: <FinancialPositionHistory rows={rows} /> },
    { id: "scale", title: "Institutional Scale", content: <InstitutionalScaleHistory rows={rows} /> },
  ].filter(({ id }) => section === "overview" || id === section);

  return (
    <>
      {sections.map(({ id, title, content }, index) => {
        if (index > 0 && loadingYears.length > 0) return null;
        const headingId = `historical-${id}-heading`;
        return (
          <section key={id} className="financial-history" aria-labelledby={headingId}>
            <header>
              <h2 id={headingId}>{title}</h2>
              {index === 0 && <p>Reporting years {startYear}–{endYear}.</p>}
            </header>
            {loadingYears.length > 0 ? (
              <p role="status">Loading financial history…</p>
            ) : (
              <>
                {index === 0 && failedYears.length > 0 && (
                  <p role="status">Unable to load reporting years: {failedYears.join(", ")}.</p>
                )}
                {index === 0 && missingYears.length > 0 && (
                  <p>{institutionName}: No published financial summary for {missingYears.join(", ")}.</p>
                )}
                {content}
              </>
            )}
          </section>
        );
      })}
    </>
  );
}

export default IndividualHistory;
