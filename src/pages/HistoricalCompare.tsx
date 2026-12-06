import FinancialPositionHistory from "../components/financial-history/FinancialPositionHistory";
import InstitutionalScaleHistory from "../components/financial-history/InstitutionalScaleHistory";
import FinancialPerformanceHistory from "../components/financial-history/FinancialPerformanceHistory";
import { useMemo, useRef, useState } from "react";
import { assignHistoricalInstitutionColors } from "../utils/historicalInstitutionColors";
import { Building2, Plus, X } from "lucide-react";
import InstitutionPicker, {
  type InstitutionPickerHandle,
} from "../components/InstitutionPicker";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import "../styles/historical-compare.css";
import { Link, useSearchParams } from "react-router";
import ReportingPeriodSelector from "../components/ReportingPeriodSelector";
import { useInstitutionFinancialHistories } from "../hooks/useFinancialHistory";
import { parseHistoricalUnitids } from "../utils/comparisonParams";
import { MAX_COMPARISON_SELECTIONS } from "../config/comparison";
import { DEFAULT_YEAR, SUPPORTED_YEARS } from "../config/reportingYears";

function HistoricalCompare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const unitids = useMemo(() => parseHistoricalUnitids(searchParams), [searchParams]);
  const [previousColors, setPreviousColors] = useState(() =>
    assignHistoricalInstitutionColors(unitids),
  );
  const institutionColors = assignHistoricalInstitutionColors(unitids, previousColors);
  if (institutionColors !== previousColors) {
    setPreviousColors(institutionColors);
  }
  // Until multi-institution charts are introduced, render only the first selection.
  const unitid = unitids[0] ?? null;

  const firstYear = Math.min(...SUPPORTED_YEARS);
  const lastYear = Math.max(...SUPPORTED_YEARS);
  const from =
    SUPPORTED_YEARS.find((year) => year === Number(searchParams.get("from"))) ??
    firstYear;
  const to =
    SUPPORTED_YEARS.find((year) => year === Number(searchParams.get("to"))) ??
    lastYear;

  // Historical comparison requires at least two distinct reporting years.
  const startYear = from < to ? from : firstYear;
  const endYear = from < to ? to : lastYear;

  const years = useMemo(
    () =>
      SUPPORTED_YEARS.filter((year) => year >= startYear && year <= endYear),
    [startYear, endYear],
  );
  const { histories, loadingYears, failedYears, missingYearsByInstitution } = useInstitutionFinancialHistories(unitids, years);
  const rows = unitid === null ? [] : histories.get(unitid) ?? [];


  const pickerRef = useRef<InstitutionPickerHandle>(null);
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

  function openPicker() {
    pickerRef.current?.open();
  }

  function updateSelection(ids: number[]) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete("unitid");
      if (ids.length) next.set("unitids", ids.join(","));
      else next.delete("unitids");
      return next;
    });
  }

  return (
    <main className="main historical-compare">
      <header className="comparison-toolbar">
        <h1>Historical Compare</h1>
      </header>
      {unitid !== null && loadingYears.length === 0 && (
        <nav
          className="comparison-section-nav"
          aria-label="Historical comparison sections"
        >
          <a href="#historical-overview">Overview</a>
          <a href="#historical-performance-heading">Performance</a>
          <a href="#historical-position-heading">Position</a>
          <a href="#historical-scale-heading">Scale</a>
        </nav>
      )}
      <section
        className="historical-selection"
        id="historical-overview"
        aria-label="Historical comparison selection"
      >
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
                  <h2>{selected?.inst_name ?? `Institution ${id}`}</h2>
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
                    to={`/?unitid=${id}&year=${profileYear}`}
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
        {unitids.length < MAX_COMPARISON_SELECTIONS && (
          <button
            type="button"
            className="comparison-empty-slot historical-institution-slot"
            onClick={openPicker}
          >
            <Plus size={32} aria-hidden="true" />
            <strong>
              {unitids.length === 0 ? "Select institution" : "Add institution"}
            </strong>
            <span>Search for a university</span>
          </button>
        )}
        <ReportingPeriodSelector
          from={startYear}
          to={endYear}
          onChange={(from, to) => {
            setSearchParams((previous) => {
              const next = new URLSearchParams(previous);
              next.set("from", String(from));
              next.set("to", String(to));
              return next;
            });
          }}
        />
      </section>
      {unitids.length > 1 && (
        <p role="status">
          Multiple institutions are selected. For now, charts show only the
          first institution.
        </p>
      )}
      {unitid === null ? (
        <p className="historical-empty-note">
          Select an institution to explore its financial history.
        </p>
      ) : (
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
                {unitids.map((id) => {
                  const missingYears = missingYearsByInstitution.get(id) ?? [];
                  if (missingYears.length === 0) return null;
                  const name = directory.status === "success"
                    ? directory.data.find((institution) => institution.unitid === id)?.inst_name
                    : undefined;
                  return (
                    <p key={id}>
                      {name ?? `Institution ${id}`}: No published financial summary for {missingYears.join(", ")}.
                    </p>
                  );
                })}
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
      )}
      <InstitutionPicker
        ref={pickerRef}
        title={unitids.length === 0 ? "Select institution" : "Add institution"}
        directory={availableDirectory}
        onSelect={({ unitid }) => {
          if (
            !unitids.includes(unitid) &&
            unitids.length < MAX_COMPARISON_SELECTIONS
          ) {
            updateSelection([...unitids, unitid]);
          }
        }}
      >
        <p className="historical-picker-note">
          Search uses the {DEFAULT_YEAR} university directory.
        </p>
      </InstitutionPicker>
    </main>
  );
}

export default HistoricalCompare;
