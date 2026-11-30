/*
 * Financial Explorer page.
 * - Loads the local university directory and field metadata.
 * - Accepts a unitid query parameter, including links from the map.
 * - Fetches the selected institution's finance record for the reporting year from the API.
 *
 * The URL owns institution and reporting year selection; this page derives the selected
 * institution and loads its financial data.
 */
import { Link, useSearchParams } from "react-router";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { useUniversityFinances } from "../hooks/useUniversityFinances";
import { useVariableMetadata } from "../hooks/useVariableMetadata";

import type { University } from "../types/university.ts";
import type { VariableMetadata } from "../types/metadata.ts";

import UniversitySearch from "../components/UniversitySearch";
import UniversityFinances from "../components/university-finances/UniversityFinances";
import FinancialOverview from "../components/financial-overview/FinancialOverview";

import { useReportingYear } from "../hooks/useReportingYear";
import YearSelector from "../components/YearSelector";

import AddToCompareButton from "../components/comparison/AddToCompareButton";

const EMPTY_UNIVERSITIES: University[] = [];
const EMPTY_METADATA: Record<string, VariableMetadata> = {};

function Explorer() {
  const { year } = useReportingYear();

  const [searchParams, setSearchParams] = useSearchParams();
  const unitid = Number(searchParams.get("unitid"));
  const hasValidUnitid = Number.isSafeInteger(unitid) && unitid > 0;

  const directory = useUniversityDirectory(year);
  const universities =
    directory.status === "success" ? directory.data : EMPTY_UNIVERSITIES;

  const selectedUniversity = hasValidUnitid
    ? (universities.find((university) => university.unitid === unitid) ?? null)
    : null;

  const finance = useUniversityFinances(
    selectedUniversity?.unitid ?? null,
    year,
  );
  const metadata = useVariableMetadata();
  const finances = finance.status === "success" ? finance.data : null;
  const variables =
    metadata.status === "success" ? metadata.data : EMPTY_METADATA;

  function handleUniversitySelect(university: University | null) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (university) {
        next.set("unitid", String(university.unitid));
      } else {
        next.delete("unitid");
      }

      return next;
    });
  }

  return (
    <main className="main">
      {/* Introduction section */}
      <section className="intro">
        <div className="container">
          <h1>University Financial Explorer</h1>
          <p>
            Loaded {universities.length} universities for {year}.
          </p>
          <YearSelector />
        </div>
      </section>

      {/* University search section */}
      <UniversitySearch
        universities={universities}
        selectedUniversity={selectedUniversity}
        onSelect={handleUniversitySelect}
      />

      {/* Display selected university information */}
      {selectedUniversity && (
        <section className="selected-university">
          <div className="container">
            <p>Selected University:</p>
            <h2>{selectedUniversity.inst_name}</h2>
            <p>
              {selectedUniversity.city}, {selectedUniversity.state_abbr}
            </p>
            <p>IPEDS ID: {selectedUniversity.unitid}</p>
            <div className="university-actions">
              <Link
                className="btn"
                data-variant="secondary"
                to={`/map-view?unitid=${selectedUniversity.unitid}&year=${year}`}
              >
                View on Map
              </Link>
              <AddToCompareButton
                unitid={selectedUniversity.unitid}
                year={year}
              />
            </div>
          </div>
        </section>
      )}

      {/* Reporting data availability */}
      {directory.status === "error" && (
        <p role="alert">
          Unable to load the university directory for {year}. Please try again.
        </p>
      )}

      {directory.status === "loading" && (
        <p role="status">Loading university directory for {year}...</p>
      )}

      {directory.status === "success" &&
        hasValidUnitid &&
        !selectedUniversity && (
          <p role="status">
            The selected university is not available in the {year} dataset. Try
            selecting another reporting year.
          </p>
        )}

      {finance.status === "error" && (
        <p role="alert">
          Unable to load financial data for {year}. Please try again.
        </p>
      )}

      {finance.status === "loading" && (
        <p role="status">Loading financial data for {year}...</p>
      )}

      {finance.status === "success" && finance.data === null && (
        <p role="status">
          No financial data is available for this university in {year}.
        </p>
      )}

      {/* Display financial data for the selected university */}
      {finances && (
        <>
          <FinancialOverview finances={finances} variables={variables} />
          <UniversityFinances finances={finances} variables={variables} />
        </>
      )}
    </main>
  );
}

export default Explorer;
