import FinancialPositionHistory from "../components/financial-history/FinancialPositionHistory";
import InstitutionalScaleHistory from "../components/financial-history/InstitutionalScaleHistory";
import FinancialPerformanceHistory from "../components/financial-history/FinancialPerformanceHistory";
import { useRef, useState } from "react";
import { Plus, Search } from "lucide-react";
import UniversitySearch from "../components/UniversitySearch";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import "../styles/historical-compare.css";
import { useSearchParams } from "react-router";
import ReportingPeriodSelector from "../components/ReportingPeriodSelector";
import PageIntro from "../components/PageIntro";
import { useAnnualData } from "../hooks/useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";
import { buildFinancialHistory } from "../utils/buildFinancialHistory";
import { currencyFormatter } from "../utils/formatters";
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
      <PageIntro title="Historical Compare">
        <p>Explore how an institution's finances change over time.</p>
      </PageIntro>
      <section aria-label="Historical comparison selection">
        <ReportingPeriodSelector from={startYear} to={endYear}
          onChange={(from, to) => {
            setSearchParams((previous) => {
              const next = new URLSearchParams(previous);
              next.set("from", String(from));
              next.set("to", String(to));
              return next;
            });
          }} />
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
            <button type="button" className="btn" onClick={openPicker}>
              <Search size={16} aria-hidden="true" /> Change institution
            </button>
          </div>
        )}
      </section>
      {unitid === null ? <p>Select an institution to explore its financial history.</p> : (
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
          <section aria-labelledby="historical-data-heading">
            <h2 id="historical-data-heading">Historical data preview</h2>
            <p>Published annual financial summaries. Missing values are not treated as zero.</p>
            <table>
              <caption>Reporting years {startYear}–{endYear}</caption>
              <thead>
                <tr><th scope="col">Year</th><th scope="col">Availability</th><th scope="col">Revenue</th><th scope="col">Expenses</th></tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const result = results[row.year];
                  const status = result?.status === "error" ? "Request failed"
                    : result?.status !== "success" ? "Loading"
                    : row.available ? "Available" : "No published summary";
                  return (
                    <tr key={row.year}>
                      <th scope="row">{row.year}</th>
                      <td>{status}</td>
                      <td>{row.revenue === null ? "—" : currencyFormatter.format(row.revenue)}</td>
                      <td>{row.expenses === null ? "—" : currencyFormatter.format(row.expenses)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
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
