import FinancialPositionHistory from "../components/financial-history/FinancialPositionHistory";
import InstitutionalScaleHistory from "../components/financial-history/InstitutionalScaleHistory";
import FinancialPerformanceHistory from "../components/financial-history/FinancialPerformanceHistory";
import { useRef, useState } from "react";
import { Building2, Plus, Search } from "lucide-react";
import UniversitySearch from "../components/UniversitySearch";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import "../styles/historical-compare.css";
import { Link, useSearchParams } from "react-router";
import ReportingPeriodSelector from "../components/ReportingPeriodSelector";
import { useAnnualData } from "../hooks/useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";
import { buildFinancialHistory } from "../utils/buildFinancialHistory";
import type { UniversityFinanceSummary } from "../types/finance";
import { DEFAULT_YEAR, SUPPORTED_YEARS } from "../config/reportingYears";

function HistoricalCompare() {
  const [searchParams, setSearchParams] = useSearchParams();
  const unitidParam = searchParams.get("unitid") ?? "";
  const parsedUnitid = Number(unitidParam);
  const unitid = /^\d+$/.test(unitidParam) &&
    Number.isSafeInteger(parsedUnitid) && parsedUnitid > 0
    ? parsedUnitid
    : null;

  const firstYear = Math.min(...SUPPORTED_YEARS);
  const lastYear = Math.max(...SUPPORTED_YEARS);
  const from = SUPPORTED_YEARS.find(
    (year) => year === Number(searchParams.get("from")),
  ) ?? firstYear;
  const to = SUPPORTED_YEARS.find(
    (year) => year === Number(searchParams.get("to")),
  ) ?? lastYear;

  // Historical comparison requires at least two distinct reporting years.
  const startYear = from < to ? from : firstYear;
  const endYear = from < to ? to : lastYear;

  const years = SUPPORTED_YEARS.filter((year) => year >= startYear && year <= endYear);
  const results = useAnnualData(unitid === null ? [] : years, "finance-summaries", fetchFinanceSummaries);
  const records: Partial<Record<number, UniversityFinanceSummary | null>> = {};
  if (unitid !== null) {
    for (const year of years) {
      const result = results[year];
      if (result?.status === "success") {
        records[year] = result.data.find((record) => record.unitid === unitid) ?? null;
      }
    }
  }
  const rows = unitid === null ? [] : buildFinancialHistory(years, records);

  const loadingYears = years.filter((year) => !results[year] || results[year]?.status === "loading" || results[year]?.status === "idle");
  const failedYears = years.filter((year) => results[year]?.status === "error");
  const missingYears = rows.filter((row) => results[row.year]?.status === "success" && !row.available).map((row) => row.year);

  // Use the latest available summary in the committed reporting period.
  const profileYear = loadingYears.length === 0
    ? [...rows].reverse().find((row) => row.available)?.year
    : undefined;

  const pickerRef = useRef<HTMLDialogElement>(null);
  const [pickerSession, setPickerSession] = useState(0);
  const directory = useUniversityDirectory(DEFAULT_YEAR);
  const selected = directory.status === "success"
    ? directory.data.find((university) => university.unitid === unitid)
    : undefined;

  function openPicker() {
    pickerRef.current?.showModal();
    pickerRef.current?.querySelector("input")?.focus();
  }

  function selectInstitution(id: number) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("unitid", String(id));
      return next;
    });
    pickerRef.current?.close();
  }

  return (
    <main className="main historical-compare">
      <header className="comparison-toolbar">
        <h1>Historical Compare</h1>
      </header>
      {unitid !== null && loadingYears.length === 0 && (
        <nav className="comparison-section-nav" aria-label="Historical comparison sections">
          <a href="#historical-overview">Overview</a>
          <a href="#historical-performance-heading">Performance</a>
          <a href="#historical-position-heading">Position</a>
          <a href="#historical-scale-heading">Scale</a>
        </nav>
      )}
      <section className="historical-selection" id="historical-overview" aria-label="Historical comparison selection">
        {unitid === null ? (
          <button type="button" className="comparison-empty-slot historical-institution-slot" onClick={openPicker}>
            <Plus size={32} aria-hidden="true" />
            <strong>Select institution</strong>
            <span>Search for a university</span>
          </button>
        ) : (
          <div className="historical-institution-selection">
            <div>
              <h2>{selected?.inst_name ?? `Institution ${unitid}`}</h2>
              {selected && <p>{selected.city}, {selected.state_abbr}</p>}
              {!selected && directory.status === "success" && <p>Not listed in the latest directory.</p>}
              {directory.status === "loading" && <p role="status">Loading institution details...</p>}
              {directory.status === "error" && <p role="alert">Unable to load university directory.</p>}
            </div>
            <div className="historical-institution-actions">
              {profileYear !== undefined && (
                <Link className="btn" data-variant="secondary" to={`/?unitid=${unitid}&year=${profileYear}`}>
                  <Building2 size={16} aria-hidden="true" /> View {profileYear} Profile
                </Link>
              )}
              <button type="button" className="btn" data-variant="secondary" onClick={openPicker}>
                <Search size={16} aria-hidden="true" /> Change institution
              </button>
            </div>
          </div>
        )}
        <ReportingPeriodSelector from={startYear} to={endYear}
          onChange={(from, to) => {
            setSearchParams((previous) => {
              const next = new URLSearchParams(previous);
              next.set("from", String(from));
              next.set("to", String(to));
              return next;
            });
          }} />
      </section>
      {unitid === null ? <p className="historical-empty-note">Select an institution to explore its financial history.</p> : (
        <>
          <section className="financial-history" aria-labelledby="historical-performance-heading">
            <header>
              <h2 id="historical-performance-heading">Financial Performance</h2>
              <p>Reporting years {startYear}–{endYear}.</p>
            </header>
            {loadingYears.length > 0 ? <p role="status">Loading financial history…</p> : (
              <>
                {failedYears.length > 0 && <p role="status">Unable to load reporting years: {failedYears.join(", ")}.</p>}
                {missingYears.length > 0 && <p>No published financial summary for {missingYears.join(", ")}.</p>}
                <FinancialPerformanceHistory rows={rows} />
              </>
            )}
          </section>
          {loadingYears.length === 0 && (
            <>
              <section className="financial-history" aria-labelledby="historical-position-heading">
                <h2 id="historical-position-heading">Financial Position</h2>
                <FinancialPositionHistory rows={rows} />
              </section>
              <section className="financial-history" aria-labelledby="historical-scale-heading">
                <h2 id="historical-scale-heading">Institutional Scale</h2>
                <InstitutionalScaleHistory rows={rows} />
              </section>
            </>
          )}
        </>
      )}
      <dialog
        ref={pickerRef}
        className="comparison-picker"
        aria-label="Select institution"
        onClose={() => setPickerSession((session) => session + 1)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="comparison-picker-panel">
          <div className="comparison-picker-heading">
            <h2>Select institution</h2>
            <button type="button" className="btn" data-variant="ghost" data-size="sm"
              onClick={() => pickerRef.current?.close()}>Close</button>
          </div>
          {directory.status === "success" ? (
            <UniversitySearch key={pickerSession} universities={directory.data}
              selectedUniversity={null} autoFocus dismissOnEscape={false}
              onSelect={({ unitid }) => selectInstitution(unitid)} />
          ) : directory.status === "error" ? (
            <p role="alert">Unable to load university directory.</p>
          ) : <p role="status">Loading university directory...</p>}
          <p className="historical-picker-note">Search uses the {DEFAULT_YEAR} university directory.</p>
        </div>
      </dialog>
    </main>
  );
}

export default HistoricalCompare;
