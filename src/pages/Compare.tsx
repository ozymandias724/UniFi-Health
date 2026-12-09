import { Columns2 } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { parseAsStringLiteral, useQueryStates } from "nuqs";
import * as Tabs from "@radix-ui/react-tabs";
import "../styles/profile-tabs.css";
import { comparisonUnitidsParser } from "../hooks/comparisonQueryParsers";
import { useMemo } from "react";
import { reportingYearParser } from "../hooks/useReportingYear";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import InstitutionSelection from "../components/InstitutionSelection";
import YearSelector from "../components/YearSelector";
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
  const selections = useMemo(() => unitids.map((unitid) => ({ unitid, year })), [unitids, year]);
  const directory = useUniversityDirectory(year);
  const profileYears = new Map<number, number>();
  if (directory.status === "success") {
    for (const id of unitids) {
      if (directory.data.some((institution) => institution.unitid === id)) {
        profileYears.set(id, year);
      }
    }
  }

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
      <header className="page-header">
        <h1>Compare Universities</h1>
      </header>
      <section className={unitids.length === 0 ? "comparison-selection comparison-selection-empty" : "comparison-selection"} aria-label="Comparison selection">
        {unitids.length === 0 && (
          <EmptyState
            icon={<Columns2 size={36} />}
            title="How do universities compare?"
            description="Explore the financial differences between up to four institutions within the same reporting year."
          />
        )}
        <InstitutionSelection
          unitids={unitids}
          directory={directory}
          directoryYear={year}
          profileYears={profileYears}
          onChange={updateSelection}
        />
        {unitids.length > 0 && (
          <div className="comparison-year-control">
            <YearSelector />
          </div>
        )}
      </section>
      {unitids.length > 0 && (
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
        {COMPARISON_TABS.map((section) => (
          <Tabs.Content key={section} value={section} className="content-tab-panel">
            {(unitids.length < 2 ? "overview" : tab) === section && (
              <>
                {section === "overview" && (
                  <section className="comparison-results">
                    {results.map((result) => (
                      <ComparisonCard
                        key={result.selection.unitid}
                        {...result}
                      />
                    ))}
                  </section>
                )}
                {rows.length >= 2 ? (
                  <>
                    {(section === "overview" || section === "performance") && (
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
                    )}
                    {(section === "overview" || section === "position") && (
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
                    )}
                    {(section === "overview" || section === "scale") && (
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
                    )}
                  </>
                ) : unitids.length >= 2 && (
                  <p className="comparison-note">At least two institutions with available financial data are needed for this comparison.</p>
                )}
              </>
            )}
          </Tabs.Content>
        ))}
      </Tabs.Root>
      )}
    </main>
  );
}

export default Compare;
