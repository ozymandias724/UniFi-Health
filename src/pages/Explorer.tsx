import { mapLink } from "../utils/applicationUrl";
/*
 * Financial Explorer page.
 * - Loads the local university directory and field metadata.
 * - Accepts a unitids query parameter, including links from the map.
 * - Fetches the selected institution's finance record for the reporting year from the API.
 *
 * The URL owns institution and reporting year selection; this page derives the selected
 * institution and loads its financial data.
 */
import { Map, Search } from "lucide-react";
import { Link } from "react-router";
import * as Tabs from "@radix-ui/react-tabs";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import "../styles/profile-tabs.css";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import { useUniversityFinances } from "../hooks/useUniversityFinances";
import { useVariableMetadata } from "../hooks/useVariableMetadata";

import type { University } from "../types/university.ts";
import type { VariableMetadata } from "../types/metadata.ts";

import UniversityFinances from "../components/university-finances/UniversityFinances";
import FinancialHistory from "../components/financial-history/FinancialHistory";
import CategoryChart from "../components/financial-overview/CategoryChart";
import {
  revenueCategories,
  expenseCategories,
} from "../components/financial-overview/financeCategories";
import FinancialOverview from "../components/financial-overview/FinancialOverview";

import { useInstitutionId } from "../hooks/useInstitutionId";
import { useReportingYear } from "../hooks/useReportingYear";
import YearSelector from "../components/YearSelector";

import ReportingDataStatus from "../components/ReportingDataStatus.tsx";

import FinancialSnapshotCard from "../components/financial-overview/FinancialSnapshotCard";
import CompareInstitutionLink from "../components/comparison/CompareInstitutionLink";

const PROFILE_TABS = ["overview", "history", "breakdown", "data"] as const;
const profileTabParser = parseAsStringLiteral(PROFILE_TABS)
  .withDefault("overview")
  .withOptions({ history: "push" });

const EMPTY_UNIVERSITIES: University[] = [];
const EMPTY_METADATA: Record<string, VariableMetadata> = {};

function Explorer({ onSearch }: { onSearch: () => void }) {
  const { year } = useReportingYear();
  const [tab, setTab] = useQueryState("tab", profileTabParser);

  const { unitid } = useInstitutionId();
  const hasValidUnitid = unitid !== null;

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

  if (!hasValidUnitid) {
    return (
      <main className="main explorer explorer-landing">
        <section className="explorer-intro">
          <h1>How financially healthy is your university?</h1>
          <p>
            Explore a decade of financial data from thousands of colleges and
            universities across the United States.
          </p>
          <button type="button" className="explorer-search-trigger" onClick={onSearch} aria-haspopup="dialog">
            <span className="explorer-search-icon"><Search size={36} aria-hidden="true" /></span>
            <span>Find an institution</span>
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="main explorer">
      {!selectedUniversity && (
        <section className="explorer-toolbar">
          <h1 className="visually-hidden">University financial profile</h1>
          <YearSelector />
        </section>
      )}

      <ReportingDataStatus
        year={year}
        directory={directory}
        finance={finance}
        hasValidUnitid={hasValidUnitid}
        selectedUniversity={selectedUniversity}
      />

      {hasValidUnitid && (
        <section className="explorer-profile" aria-label="Financial profile">
          {selectedUniversity && (
            <header className="page-header explorer-profile-header">
              <div>
                <h1>{selectedUniversity.inst_name}</h1>
                <p>{selectedUniversity.city}, {selectedUniversity.state_abbr}</p>
              </div>
              <YearSelector />
              <div className="explorer-profile-actions">
                <Link className="btn" data-variant="secondary"
                  to={mapLink(selectedUniversity.unitid, year)}>
                  <Map size={16} aria-hidden="true" /> View on Map
                </Link>
                <CompareInstitutionLink unitid={selectedUniversity.unitid} year={year} />
              </div>
            </header>
          )}
          <Tabs.Root value={tab} activationMode="manual" onValueChange={(value) => {
            const next = PROFILE_TABS.find((item) => item === value);
            if (next) void setTab(next);
          }}>
            <Tabs.List className="content-tabs" aria-label="Financial profile sections">
              <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
              <Tabs.Trigger value="history">History</Tabs.Trigger>
              <Tabs.Trigger value="breakdown">Breakdown</Tabs.Trigger>
              <Tabs.Trigger value="data">Financial Data</Tabs.Trigger>
            </Tabs.List>
            {PROFILE_TABS.map((section) => (
              <Tabs.Content key={section} className="content-tab-panel" value={section}>
                {tab === section && (
                  <>
                    {section === "overview" && selectedUniversity && finances && (
                      <FinancialSnapshotCard name="Financial Snapshot" year={year}>
                        <FinancialOverview finances={finances} />
                      </FinancialSnapshotCard>
                    )}
                    {(section === "overview" || section === "history") && (
                      <FinancialHistory unitid={unitid} />
                    )}
                    {(section === "overview" || section === "breakdown") && finances && (
                      <section className="financial-breakdown-group">
                        <h2>Revenue and Expenditure Breakdown</h2>
                        <div className="financial-overview-charts">
                          <div className="container">
                            <CategoryChart title="Revenue" finances={finances}
                              variables={variables} categories={revenueCategories} />
                            <CategoryChart title="Expenditures" finances={finances}
                              variables={variables} categories={expenseCategories} />
                          </div>
                        </div>
                      </section>
                    )}
                    {(section === "overview" || section === "data") && finances && (
                      <UniversityFinances finances={finances} variables={variables} />
                    )}
                  </>
                )}
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </section>
      )}
    </main>
  );
}

export default Explorer;
