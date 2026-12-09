import { parseAsStringLiteral, useQueryStates } from "nuqs";
import * as Tabs from "@radix-ui/react-tabs";
import "../styles/profile-tabs.css";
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

const COMPARISON_TABS = ["overview", "performance", "position", "scale"] as const;
const comparisonTabParser = parseAsStringLiteral(COMPARISON_TABS).withDefault("overview");

function Compare() {
  const [{ year, unitids, tab }, setComparison] = useQueryStates({
    year: reportingYearParser,
    unitids: comparisonUnitidsParser,
    tab: comparisonTabParser,
  }, { history: "push" });
  const [pickerOpen, setPickerOpen] = useState(false);
  const selections = useMemo(() => unitids.map((unitid) => ({ unitid, year })), [unitids, year]);
  const directory = useUniversityDirectory(year);
  const availableDirectory = useMemo(() => directory.status === "success"
    ? { ...directory, data: directory.data.filter(({ unitid }) => !unitids.includes(unitid)) }
    : directory, [directory, unitids]);

  function updateSelection(nextUnitids: number[]) {
    void setComparison({ year, unitids: nextUnitids.length ? nextUnitids : null,
      ...(nextUnitids.length < 2 ? { tab: null } : {}),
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
      <section className="page-header" aria-label="Comparison controls">
        <h1>Compare Universities</h1>
        <ExpandableYearSelector />
      </section>

      <Tabs.Root className="comparison-tabs" value={unitids.length >= 2 ? tab : "overview"}
        activationMode="manual" onValueChange={(value) => {
          const next = COMPARISON_TABS.find((item) => item === value);
          if (next) void setComparison({ tab: next });
        }}>
        {unitids.length >= 2 && (
          <Tabs.List className="content-tabs" aria-label="Comparison sections">
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="performance">Performance</Tabs.Trigger>
            <Tabs.Trigger value="position">Position</Tabs.Trigger>
            <Tabs.Trigger value="scale">Scale</Tabs.Trigger>
          </Tabs.List>
        )}
        <Tabs.Content value="overview" className="content-tab-panel">
          <section className="comparison-results">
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

        </Tabs.Content>
        <Tabs.Content value="performance" className="content-tab-panel">
          {rows.length >= 2 ? (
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
          ) : <p className="comparison-note">At least two institutions with available financial data are needed for this comparison.</p>}
        </Tabs.Content>
        <Tabs.Content value="position" className="content-tab-panel">
          {rows.length >= 2 ? (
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
          ) : <p className="comparison-note">At least two institutions with available financial data are needed for this comparison.</p>}
        </Tabs.Content>
        <Tabs.Content value="scale" className="content-tab-panel">
          {rows.length >= 2 ? (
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
          ) : <p className="comparison-note">At least two institutions with available financial data are needed for this comparison.</p>}
        </Tabs.Content>
      </Tabs.Root>
    </main>
  );
}

export default Compare;
