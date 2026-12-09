import { resolveReportingPeriod } from "../utils/applicationUrl";
import { useMemo } from "react";
import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { reportingPeriodQueryParsers } from "../hooks/reportingPeriodQueryParsers";
import SectorTrends from "../components/trends/SectorTrends";
import GradeMigration, { outcomes, type MigrationSelection } from "../components/trends/GradeMigration";
import ReportingPeriodDialog from "../components/ReportingPeriodDialog";
import "../styles/trends.css";
import { SUPPORTED_YEARS } from "../config/reportingYears";
import { useAnnualData } from "../hooks/useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";
import { buildGradeMigration } from "../utils/buildGradeMigration";
import { buildSectorSummary } from "../utils/buildSectorSummary";

const trendsQueryParsers = {
  ...reportingPeriodQueryParsers,
  migration: parseAsString,
  outcome: parseAsStringLiteral(outcomes),
};

function Trends() {
  const [query, setQuery] = useQueryStates(trendsQueryParsers, { history: "push" });
  const { startYear, endYear } = resolveReportingPeriod(query.from, query.to);
  const years = useMemo(() => SUPPORTED_YEARS.filter((year) => year >= startYear && year <= endYear), [startYear, endYear]);
  const results = useAnnualData(years, "finance-summaries", fetchFinanceSummaries);
  const rows = useMemo(() => years.map((year) => {
    const result = results[year];
    return {
      year,
      status: result?.status ?? "loading",
      summary: result?.status === "success" ? buildSectorSummary(result.data) : null,
    };
  }), [results, years]);
  const migrationRows = useMemo(() => years.slice(1).map((year, index) => {
    const previousYear = years[index];
    const previous = results[previousYear];
    const current = results[year];
    const migration = previous?.status === "success" && current?.status === "success"
      ? buildGradeMigration(previous.data, current.data) : null;
    const percent = (count: number) => migration && migration.gradedCount > 0
      ? count / migration.gradedCount * 100 : null;
    return {
      previousYear,
      currentYear: year,
      period: `${previousYear}–${String(year).slice(-2)}`,
      improved: percent(migration?.improved.length ?? 0),
      unchanged: percent(migration?.unchanged.length ?? 0),
      declined: percent(migration?.declined.length ?? 0),
      graded: migration?.gradedCount ?? null,
      migration,
    };
  }), [results, years]);
  const migrationParam = query.migration;
  const outcomeParam = query.outcome;
  const selectedRow = migrationRows.find(row => `${row.previousYear}-${row.currentYear}` === migrationParam);
  const selection = selectedRow && outcomeParam ? { period: selectedRow.period, outcome: outcomeParam } : null;
  const setSelection = (nextSelection: MigrationSelection | null) => {
    const row = migrationRows.find(row => row.period === nextSelection?.period);
    void setQuery({
      migration: row && nextSelection ? `${row.previousYear}-${row.currentYear}` : null,
      outcome: row && nextSelection ? nextSelection.outcome : null,
    });
  };
  return (
    <main className="main trends">
      <header className="page-header page-header-intro">
        <h1>Higher Education Trends</h1>
        <p>Explore how the financial landscape of higher education has changed over time.</p>
      </header>
      <ReportingPeriodDialog from={startYear} to={endYear} onChange={(from, to) => {
        void setQuery({ from, to, migration: null, outcome: null });
      }} />
      <SectorTrends rows={rows} />
      <GradeMigration migrationRows={migrationRows} selection={selection} selectedRow={selectedRow} setSelection={setSelection} />
    </main>
  );
}

export default Trends;
