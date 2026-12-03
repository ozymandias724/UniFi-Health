import { useRef, useState } from "react";
import { Plus, Search } from "lucide-react";
import UniversitySearch from "../components/UniversitySearch";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import "../styles/historical-compare.css";
import { useSearchParams } from "react-router";
import ReportingPeriodSelector from "../components/ReportingPeriodSelector";
import PageIntro from "../components/PageIntro";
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
        <p>Historical analysis is coming next.</p>
      </section>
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
