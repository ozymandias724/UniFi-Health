import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { parseComparisonUnitids } from "../utils/comparisonParams";
import { useReportingYear } from "../hooks/useReportingYear";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { MAX_COMPARISON_SELECTIONS } from "../config/comparison";
import UniversitySearch from "../components/UniversitySearch";
import YearSelector from "../components/YearSelector";
import { useComparisonUniversities } from "../hooks/useComparisonUniversities";

import PageIntro from "../components/PageIntro";

import { buildFinanceChartRow } from "../utils/buildFinanceChartRow";
import RevenueExpenseChart from "../components/charts/RevenueExpenseChart";
import RevenueCoverageChart from "../components/charts/RevenueCoverageChart";
import AssetsLiabilitiesChart from "../components/charts/AssetsLiabilitiesChart";
import LiabilitiesAssetsRatioChart from "../components/charts/LiabilitiesAssetsRatioChart";
import NetAssetsChart from "../components/charts/NetAssetsChart";
import EnrollmentChart from "../components/charts/EnrollmentChart";
import PerStudentFinanceChart from "../components/charts/PerStudentFinanceChart";

import ComparisonCard from "../components/comparison/ComparisonCard";

function Compare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { year } = useReportingYear();
  const unitidsParam = searchParams.get("unitids");
  const unitids = useMemo(() => parseComparisonUnitids(unitidsParam), [unitidsParam]);
  const selections = useMemo(() => unitids.map((unitid) => ({ unitid, year })), [unitids, year]);
  const directory = useUniversityDirectory(year);
  const universities = useMemo(() => directory.status === "success"
    ? directory.data.filter(({ unitid }) => !unitids.includes(unitid))
    : [], [directory, unitids]);

  function updateSelection(nextUnitids: number[]) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("year", String(year));
      if (nextUnitids.length) next.set("unitids", nextUnitids.join(","));
      else next.delete("unitids");
      return next;
    });
  }

  const results = useComparisonUniversities(selections);

  const rows = results.flatMap(({ university, finances }) =>
    university.status === "success" &&
    university.data &&
    finances.status === "success" &&
    finances.data
      ? [buildFinanceChartRow(university.data.inst_name, finances.data)]
      : [],
  );

  return (
    <main className="main comparison-view">
      <PageIntro title="Compare Universities">
        <p>
          {selections.length}{" "}
          {selections.length === 1 ? "selection" : "selections"}
        </p>
      </PageIntro>

      <section className="comparison-controls" aria-label="Comparison selection">
        <YearSelector />
        {unitids.length < MAX_COMPARISON_SELECTIONS ? (
          directory.status === "success" ? (
            <UniversitySearch key={year} universities={universities} selectedUniversity={null}
              onSelect={({ unitid }) => {
                if (!unitids.includes(unitid)) updateSelection([...unitids, unitid]);
              }} />
          ) : directory.status === "error" ? (
            <p role="alert">Unable to load university directory.</p>
          ) : <p role="status">Loading university directory...</p>
        ) : <p>Comparison limit reached ({MAX_COMPARISON_SELECTIONS} institutions).</p>}
      </section>

      {rows.length >= 2 && (
        <nav
          className="comparison-section-nav"
          aria-label="Comparison sections"
        >
          <a href="#comparison-overview">Overview</a>
          <a href="#performance-heading">Performance</a>
          <a href="#position-heading">Position</a>
          <a href="#scale-heading">Scale</a>
        </nav>
      )}

      <section className="comparison-results" id="comparison-overview">
        {results.length === 0 && (
          <p>No institutions selected for comparison.</p>
        )}

        {results.map((result) => (
          <ComparisonCard
            key={result.selection.unitid}
            onRemove={() => updateSelection(unitids.filter((id) => id !== result.selection.unitid))}
            {...result}
          />
        ))}
      </section>

      {rows.length >= 2 && (
        <>
          <section
            className="comparison-chart-group"
            aria-labelledby="performance-heading"
          >
            <h2 id="performance-heading">Financial Performance</h2>
            <div className="comparison-chart-grid">
              <RevenueExpenseChart rows={rows} />
              <RevenueCoverageChart rows={rows} />
            </div>
            <p className="comparison-note">
              These compare reported totals, not net income or overall
              institutional financial health. Expense-to-revenue ratios show
              expenses as a percentage of revenue; revenue coverage shows
              revenue as a percentage of expenses.
            </p>
          </section>
          <section
            className="comparison-chart-group"
            aria-labelledby="position-heading"
          >
            <h2 id="position-heading">Financial Position</h2>
            <div className="comparison-chart-grid">
              <AssetsLiabilitiesChart rows={rows} />
              <LiabilitiesAssetsRatioChart rows={rows} />
              <NetAssetsChart rows={rows} />
            </div>
          </section>
          <section
            className="comparison-chart-group"
            aria-labelledby="scale-heading"
          >
            <h2 id="scale-heading">Institutional Scale</h2>
            <div className="comparison-chart-grid">
              <EnrollmentChart rows={rows} />
              <PerStudentFinanceChart rows={rows} />
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default Compare;
