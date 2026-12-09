import { History } from "lucide-react";
import EmptyState from "../components/EmptyState";
import * as Tabs from "@radix-ui/react-tabs";
import { parseAsStringLiteral, useQueryState, useQueryStates } from "nuqs";
import "../styles/content-tabs.css";
import { resolveReportingPeriod } from "../utils/applicationUrl";
import ComparativeHistory from "../components/financial-history/ComparativeHistory";
import IndividualHistory from "../components/financial-history/IndividualHistory";
import { useMemo, useState } from "react";
import { assignHistoricalInstitutionColors } from "../utils/historicalInstitutionColors";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { historicalQueryParsers } from "../hooks/historicalQueryParsers";
import InstitutionSelection from "../components/InstitutionSelection";
import ReportingPeriodDialog from "../components/ReportingPeriodDialog";
import { useInstitutionFinancialHistories } from "../hooks/useFinancialHistory";

import { DEFAULT_YEAR, SUPPORTED_YEARS } from "../config/reportingYears";

const HISTORY_TABS = ["overview", "performance", "position", "scale"] as const;
const historyTabParser = parseAsStringLiteral(HISTORY_TABS)
  .withDefault("overview")
  .withOptions({ history: "push" });

function HistoricalCompare() {
  const [tab, setTab] = useQueryState("tab", historyTabParser);
  const [query, setQuery] = useQueryStates(historicalQueryParsers, { history: "push" });
  const { unitids } = query;
  const [previousColors, setPreviousColors] = useState(() =>
    assignHistoricalInstitutionColors(unitids),
  );
  const institutionColors = assignHistoricalInstitutionColors(unitids, previousColors);
  if (institutionColors !== previousColors) {
    setPreviousColors(institutionColors);
  }
  const unitid = unitids[0] ?? null;

  const { startYear, endYear } = resolveReportingPeriod(query.from, query.to);

  const years = useMemo(
    () =>
      SUPPORTED_YEARS.filter((year) => year >= startYear && year <= endYear),
    [startYear, endYear],
  );
  const { histories, loadingYears, failedYears, missingYearsByInstitution } = useInstitutionFinancialHistories(unitids, years);
  const rows = unitid === null ? [] : histories.get(unitid) ?? [];

  const directory = useUniversityDirectory(DEFAULT_YEAR);
  const profileYears = new Map<number, number>();
  if (loadingYears.length === 0) {
    for (const id of unitids) {
      const year = [...(histories.get(id) ?? [])].reverse().find((row) => row.available)?.year;
      if (year !== undefined) profileYears.set(id, year);
    }
  }

  function updateSelection(ids: number[]) {
    void setQuery({ unitids: ids.length ? ids : null });
  }

  return (
    <main className="main historical-compare">
      <header className="page-header">
        <h1>Historical Compare</h1>
      </header>
      <section
        className={unitids.length === 0 ? "comparison-selection comparison-selection-empty" : "comparison-selection"}
        id="historical-overview"
        aria-label="Historical comparison selection"
      >
        {unitids.length === 0 && (
          <EmptyState
            icon={<History size={36} />}
            title="How have universities changed?"
            description="Explore a decade of financial performance for one or more institutions."
          />
        )}
        <InstitutionSelection
          unitids={unitids}
          directory={directory}
          directoryYear={DEFAULT_YEAR}
          institutionColors={institutionColors}
          profileYears={profileYears}
          onChange={updateSelection}
        />
        {unitids.length > 0 && <ReportingPeriodDialog
          from={startYear}
          to={endYear}
          onChange={(from, to) => {
            void setQuery({ from, to });
          }}
        />}
      </section>
      {unitid !== null && (
        <Tabs.Root className="historical-tabs" value={tab} activationMode="manual"
          onValueChange={(value) => {
            const next = HISTORY_TABS.find((item) => item === value);
            if (next) void setTab(next);
          }}>
          <Tabs.List className="content-tabs" aria-label="Historical comparison sections">
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="performance">Performance</Tabs.Trigger>
            <Tabs.Trigger value="position">Position</Tabs.Trigger>
            <Tabs.Trigger value="scale">Scale</Tabs.Trigger>
          </Tabs.List>
          {/* Each section uses the same history renderer; only its chart groups vary. */}
          {HISTORY_TABS.map((section) => (
            <Tabs.Content key={section} value={section} className="content-tab-panel">
              {tab === section && (unitids.length === 1 ? (
                  <IndividualHistory
                    section={section}
                    rows={rows}
                    startYear={startYear}
                    endYear={endYear}
                    loadingYears={loadingYears}
                    failedYears={failedYears}
                    missingYears={missingYearsByInstitution.get(unitid) ?? []}
                    institutionName={
                      (directory.status === "success"
                        ? directory.data.find((institution) => institution.unitid === unitid)?.inst_name
                        : undefined) ?? `Institution ${unitid}`
                    }
                  />
                ) : (
                  <ComparativeHistory
                    section={section}
                    years={years}
                    histories={histories}
                    institutions={unitids.map((id) => ({
                      id,
                      name: (directory.status === "success"
                        ? directory.data.find((institution) => institution.unitid === id)?.inst_name
                        : undefined) ?? `Institution ${id}`,
                      color: institutionColors.get(id) ?? "var(--chart-primary)",
                    }))}
                    loadingYears={loadingYears}
                    failedYears={failedYears}
                    missingYearsByInstitution={missingYearsByInstitution}
                  />
                ))}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      )}
    </main>
  );
}

export default HistoricalCompare;
