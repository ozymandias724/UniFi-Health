import * as Tabs from "@radix-ui/react-tabs";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import "../styles/profile-tabs.css";
import { profileLink, resolveReportingPeriod } from "../utils/applicationUrl";
import ComparativeHistory from "../components/financial-history/ComparativeHistory";
import IndividualHistory from "../components/financial-history/IndividualHistory";
import { useMemo, useState } from "react";
import { assignHistoricalInstitutionColors } from "../utils/historicalInstitutionColors";
import { Building2, ChevronDown, X } from "lucide-react";
import ResponsiveDialog from "../components/ResponsiveDialog";
import UniversitySearch from "../components/UniversitySearch";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import "../styles/historical-compare.css";
import { Link } from "react-router";
import { useQueryStates } from "nuqs";
import { historicalQueryParsers } from "../hooks/historicalQueryParsers";
import ReportingPeriodDialog from "../components/ReportingPeriodDialog";
import { useInstitutionFinancialHistories } from "../hooks/useFinancialHistory";

import { MAX_COMPARISON_SELECTIONS } from "../config/comparison";
import { DEFAULT_YEAR, SUPPORTED_YEARS } from "../config/reportingYears";

const HISTORY_TABS = ["performance", "position", "scale"] as const;
const historyTabParser = parseAsStringLiteral(HISTORY_TABS)
  .withDefault("performance")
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


  const [pickerOpen, setPickerOpen] = useState(false);
  const directory = useUniversityDirectory(DEFAULT_YEAR);

  const availableDirectory =
    directory.status === "success"
      ? {
          ...directory,
          data: directory.data.filter(
            ({ unitid }) => !unitids.includes(unitid),
          ),
        }
      : directory;

  function updateSelection(ids: number[]) {
    void setQuery({ unitids: ids.length ? ids : null });
  }

  return (
    <main className="main historical-compare">
      <header className="comparison-toolbar">
        <h1>Historical Compare</h1>
      </header>
      <section
        className="historical-selection"
        id="historical-overview"
        aria-label="Historical comparison selection"
      >
        <ResponsiveDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          title="Select institutions"
          trigger={(
            <button type="button" className="historical-selection-trigger">
              <span className="historical-selection-summary">
                <strong>{unitids.length === 0 ? "Select institutions" : `${unitids.length} ${unitids.length === 1 ? "institution" : "institutions"} selected`}</strong>
                {unitids.map((id) => (
                  <span className="historical-summary-name" key={id}>
                    <span className="historical-summary-dot" style={{ backgroundColor: institutionColors.get(id) }} aria-hidden="true" />
                    {directory.status === "success" ? directory.data.find((institution) => institution.unitid === id)?.inst_name ?? `Institution ${id}` : `Institution ${id}`}
                  </span>
                ))}
              </span>
              <ChevronDown size={20} aria-hidden="true" />
            </button>
          )}
        >
          <div className="historical-picker-content">
            {unitids.length < MAX_COMPARISON_SELECTIONS && (
              availableDirectory.status === "success" ? (
                <UniversitySearch
                  universities={availableDirectory.data}
                  selectedUniversity={null}
                  dismissOnEscape={false}
                  onSelect={({ unitid: id }) => {
                    if (!unitids.includes(id) && unitids.length < MAX_COMPARISON_SELECTIONS) {
                      updateSelection([...unitids, id]);
                    }
                  }}
                />
              ) : availableDirectory.status === "error" ? (
                <p role="alert">Unable to load university directory.</p>
              ) : <p role="status">Loading university directory...</p>
            )}
            <p className="historical-picker-note" role="status">
              {unitids.length} of {MAX_COMPARISON_SELECTIONS} institutions selected. Search uses the {DEFAULT_YEAR} directory.
            </p>
            <div className="historical-picker-list">
            {unitids.map((id) => {
              const selected =
                directory.status === "success"
                  ? directory.data.find((university) => university.unitid === id)
                  : undefined;
              const profileYear = loadingYears.length === 0
                ? [...(histories.get(id) ?? [])].reverse().find((row) => row.available)?.year
                : undefined;
              return (
                <div className="historical-institution-selection" key={id}>
                  <div className="historical-institution-identity">
                    <span
                      className="historical-institution-color"
                      style={{ backgroundColor: institutionColors.get(id) }}
                      aria-hidden="true"
                    />
                    <div>
                      <h3>{selected?.inst_name ?? `Institution ${id}`}</h3>
                      {selected && (
                        <p>
                          {selected.city}, {selected.state_abbr}
                        </p>
                      )}
                      {!selected && directory.status === "success" && (
                        <p>Not listed in the latest directory.</p>
                      )}
                      {directory.status === "loading" && (
                        <p role="status">Loading institution details...</p>
                      )}
                      {directory.status === "error" && (
                        <p role="alert">Unable to load university directory.</p>
                      )}
                    </div>
                  </div>
                  <div className="historical-institution-actions">
                    {profileYear !== undefined && (
                      <Link
                        className="btn"
                        data-variant="secondary"
                        to={profileLink(id, profileYear)}
                        onClick={() => setPickerOpen(false)}
                      >
                        <Building2 size={16} aria-hidden="true" /> View{" "}
                        {profileYear} Profile
                      </Link>
                    )}
                    <button
                      type="button"
                      className="btn comparison-remove"
                      data-variant="ghost"
                      aria-label={`Remove ${selected?.inst_name ?? `institution ${id}`} from comparison`}
                      onClick={() =>
                        updateSelection(
                          unitids.filter((selectedId) => selectedId !== id),
                        )
                      }
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        </ResponsiveDialog>
        <ReportingPeriodDialog
          from={startYear}
          to={endYear}
          onChange={(from, to) => {
            void setQuery({ from, to });
          }}
        />
      </section>
      {unitid === null ? (
        <p className="historical-empty-note">
          Select an institution to explore its financial history.
        </p>
      ) : (
        <Tabs.Root className="historical-tabs" value={tab} activationMode="manual"
          onValueChange={(value) => {
            const next = HISTORY_TABS.find((item) => item === value);
            if (next) void setTab(next);
          }}>
          <Tabs.List className="profile-tabs" aria-label="Historical comparison sections">
            <Tabs.Trigger value="performance">Performance</Tabs.Trigger>
            <Tabs.Trigger value="position">Position</Tabs.Trigger>
            <Tabs.Trigger value="scale">Scale</Tabs.Trigger>
          </Tabs.List>
          {HISTORY_TABS.map((section) => (
            <Tabs.Content key={section} value={section} className="profile-tab-content">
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
