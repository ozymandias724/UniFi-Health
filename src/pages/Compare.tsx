import { useQueryStates } from "nuqs";
import { comparisonUnitidsParser } from "../hooks/comparisonQueryParsers";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { reportingYearParser } from "../hooks/useReportingYear";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { MAX_COMPARISON_SELECTIONS } from "../config/comparison";
import ResponsiveDialog from "../components/ResponsiveDialog";
import UniversitySearch from "../components/UniversitySearch";
import ExpandableYearSelector from "../components/ExpandableYearSelector";
import { useComparisonUniversities } from "../hooks/useComparisonUniversities";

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
  const [{ year, unitids }, setComparison] = useQueryStates({
    year: reportingYearParser,
    unitids: comparisonUnitidsParser,
  }, { history: "push" });
  const [pickerOpen, setPickerOpen] = useState(false);
  const selections = useMemo(() => unitids.map((unitid) => ({ unitid, year })), [unitids, year]);
  const directory = useUniversityDirectory(year);
  const availableDirectory = useMemo(() => directory.status === "success"
    ? { ...directory, data: directory.data.filter(({ unitid }) => !unitids.includes(unitid)) }
    : directory, [directory, unitids]);

  function updateSelection(nextUnitids: number[]) {
    void setComparison({ year, unitids: nextUnitids.length ? nextUnitids : null });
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
      <section className="comparison-toolbar" aria-label="Comparison controls">
        <h1>Compare Universities</h1>
        <ExpandableYearSelector />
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
        {results.map((result) => (
          <ComparisonCard
            key={result.selection.unitid}
            onRemove={() => updateSelection(unitids.filter((id) => id !== result.selection.unitid))}
            {...result}
          />
        ))}
        {unitids.length < MAX_COMPARISON_SELECTIONS && (
          <ResponsiveDialog
            open={pickerOpen}
            onOpenChange={setPickerOpen}
            title="Add institution"
            autoFocus
            trigger={(
              <button type="button" className="comparison-empty-slot">
                <Plus size={32} aria-hidden="true" />
                <strong>Add institution</strong>
                <span>Search for a university</span>
              </button>
            )}
          >
            {availableDirectory.status === "success" ? (
              <UniversitySearch
                key={year}
                universities={availableDirectory.data}
                selectedUniversity={null}
                dismissOnEscape={false}
                onSelect={({ unitid }) => {
                  setPickerOpen(false);
                  if (!unitids.includes(unitid) && unitids.length < MAX_COMPARISON_SELECTIONS) {
                    updateSelection([...unitids, unitid]);
                  }
                }}
              />
            ) : availableDirectory.status === "error" ? (
              <p role="alert">Unable to load university directory.</p>
            ) : <p role="status">Loading university directory...</p>}
          </ResponsiveDialog>
        )}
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
