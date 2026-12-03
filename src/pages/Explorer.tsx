/*
 * Financial Explorer page.
 * - Loads the local university directory and field metadata.
 * - Accepts a unitid query parameter, including links from the map.
 * - Fetches the selected institution's finance record for the reporting year from the API.
 *
 * The URL owns institution and reporting year selection; this page derives the selected
 * institution and loads its financial data.
 */
import { Map, Building2, ChartNoAxesColumn } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { useUniversityFinances } from "../hooks/useUniversityFinances";
import { useVariableMetadata } from "../hooks/useVariableMetadata";

import type { University } from "../types/university.ts";
import type { VariableMetadata } from "../types/metadata.ts";

import UniversitySearch from "../components/UniversitySearch";
import UniversityFinances from "../components/university-finances/UniversityFinances";
import FinancialHistory from "../components/financial-history/FinancialHistory";
import CategoryChart from "../components/financial-overview/CategoryChart";
import {
  revenueCategories,
  expenseCategories,
} from "../components/financial-overview/financeCategories";
import FinancialOverview from "../components/financial-overview/FinancialOverview";

import { useReportingYear } from "../hooks/useReportingYear";
import YearSelector from "../components/YearSelector";

import ReportingDataStatus from "../components/ReportingDataStatus.tsx";

import FinancialSnapshotCard from "../components/financial-overview/FinancialSnapshotCard";
import CompareInstitutionLink from "../components/comparison/CompareInstitutionLink";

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
    <main className="main explorer">
      <section className="explorer-toolbar">
        {!hasValidUnitid && (
          <div className="explorer-intro">
            <h1>Explore the financial landscape of higher education.</h1>
            <p>
              Discover, visualize and compare financial data from thousands of
              U.S. universities.
            </p>
          </div>
        )}
        {hasValidUnitid && !selectedUniversity && (
          <h1 className="visually-hidden">University financial profile</h1>
        )}
        <div className="explorer-controls">
          <UniversitySearch
            universities={universities}
            selectedUniversity={selectedUniversity}
            onSelect={handleUniversitySelect}
          />
          <YearSelector />
        </div>
      </section>

      <ReportingDataStatus
        year={year}
        directory={directory}
        finance={finance}
        hasValidUnitid={hasValidUnitid}
        selectedUniversity={selectedUniversity}
      />

      {!hasValidUnitid && directory.status === "success" && (
        <section className="explorer-welcome" aria-label="About UniFi Health">
          <div className="explorer-features">
            <div>
              <Building2 aria-hidden="true" />
              <h2>Explore</h2>
              <p>Discover institutional financial profiles.</p>
            </div>
            <div>
              <Map aria-hidden="true" />
              <h2>Map</h2>
              <p>Explore financial patterns geographically.</p>
            </div>
            <div>
              <ChartNoAxesColumn aria-hidden="true" />
              <h2>Compare</h2>
              <p>Examine institutions and historical trends.</p>
            </div>
          </div>
        </section>
      )}

      {selectedUniversity && (
        <section aria-label="Financial profile">
          <FinancialSnapshotCard
            name={selectedUniversity.inst_name}
            headingLevel={1}
            location={`${selectedUniversity.city}, ${selectedUniversity.state_abbr}`}
            year={year}
            actions={
              <>
                <Link
                  className="btn"
                  data-variant="secondary"
                  to={`/map-view?unitid=${selectedUniversity.unitid}&year=${year}`}
                >
                  <Map size={16} aria-hidden="true" /> View on Map
                </Link>
                <CompareInstitutionLink
                  unitid={selectedUniversity.unitid}
                  year={year}
                />
              </>
            }
          >
            {finances && <FinancialOverview finances={finances} />}
          </FinancialSnapshotCard>
        </section>
      )}

      {/* Published history does not depend on the detailed finance API. Keep
          it mounted across profile-year changes, even if that directory lacks the institution. */}
      {hasValidUnitid && <FinancialHistory unitid={unitid} />}

      {finances && (
        <section className="financial-breakdown-group">
          <h2>Revenue and Expenditure Breakdown</h2>
          <div className="financial-overview-charts">
            <div className="container">
              <CategoryChart
                title="Revenue"
                finances={finances}
                variables={variables}
                categories={revenueCategories}
              />
              <CategoryChart
                title="Expenditures"
                finances={finances}
                variables={variables}
                categories={expenseCategories}
              />
            </div>
          </div>
        </section>
      )}

      {finances && (
        <UniversityFinances finances={finances} variables={variables} />
      )}
    </main>
  );
}

export default Explorer;
