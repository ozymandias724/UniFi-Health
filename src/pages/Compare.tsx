import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { parseComparisonSelections } from "../utils/comparisonParams";
import { getComparisonKey } from "../utils/getComparisonKey";
import { useComparisonUniversities } from "../hooks/useComparisonUniversities";

import RevenueCoverageDonut from "../components/financial-overview/RevenueCoverageDonut";
import { buildFinanceChartRow } from "../utils/buildFinanceChartRow";
import RevenueExpenseChart from "../components/charts/RevenueExpenseChart";
import RevenueCoverageChart from "../components/charts/RevenueCoverageChart";
import AssetsLiabilitiesChart from "../components/charts/AssetsLiabilitiesChart";
import LiabilitiesAssetsRatioChart from "../components/charts/LiabilitiesAssetsRatioChart";
import NetAssetsChart from "../components/charts/NetAssetsChart";
import EnrollmentChart from "../components/charts/EnrollmentChart";
import PerStudentFinanceChart from "../components/charts/PerStudentFinanceChart";

function Compare() {
  const [searchParams] = useSearchParams();
  const itemsParam = searchParams.get("items");

  const selections = useMemo(
    () => parseComparisonSelections(itemsParam),
    [itemsParam],
  );

  const results = useComparisonUniversities(selections);

  const rows = results.flatMap(({ university, finances }) =>
    university && finances ? [buildFinanceChartRow(university.inst_name, finances)] : [],
  );

  return (
    <main className="main comparison-view">
      <section className="intro">
        <div className="container">
          <h1>Compare Universities</h1>
          <p>
            {selections.length}{" "}
            {selections.length === 1 ? "selection" : "selections"}
          </p>
        </div>
      </section>

      {rows.length > 0 && <nav className="comparison-section-nav" aria-label="Comparison sections">
        <a href="#comparison-overview">Overview</a>
        <a href="#performance-heading">Performance</a>
        <a href="#position-heading">Position</a>
        <a href="#scale-heading">Scale</a>
      </nav>}
      <section className="comparison-results" id="comparison-overview">
        {results.length === 0 && (
          <p>No institutions selected for comparison.</p>
        )}

        {results.map(
          ({ selection, university, finances, isLoading, error, isFinanceLoading, financeError }) => (
            <article
              className="comparison-card"
              key={getComparisonKey(selection)}
            >
              <p className="comparison-card-year">
                Reporting year: {selection.year}
              </p>

              {isLoading ? (
                <p role="status">Loading university...</p>
              ) : error ? (
                <p role="alert">Unable to load university directory.</p>
              ) : university ? (
                <>
                  <h2>{university.inst_name}</h2>

                  <p>
                    {university.city}, {university.state_abbr}
                  </p>

                  <p className="comparison-card-unitid">IPEDS ID: {university.unitid}</p>

                  {isFinanceLoading ? (
                    <p role="status">Loading financial data...</p>
                  ) : financeError ? (
                    <p role="alert">Unable to load financial data.</p>
                  ) : finances ? (
                    <RevenueCoverageDonut
                      compact
                      revenue={finances.rev_total_current ?? null}
                      expenses={finances.exp_total_current ?? null}
                    />
                  ) : <p>No financial data available.</p>}

                  <Link
                    className="btn"
                    data-variant="secondary"
                    to={`/?unitid=${selection.unitid}&year=${selection.year}`}
                  >
                    View Financial Profile
                  </Link>
                </>
              ) : (
                <p>
                  Institution {selection.unitid} is unavailable for this
                  reporting year.
                </p>
              )}
            </article>
          ),
        )}
      </section>
      {rows.length > 0 && (
        <>
          <section className="comparison-chart-group" aria-labelledby="performance-heading">
            <h2 id="performance-heading">Financial Performance</h2>
            <div className="comparison-chart-grid">
              <RevenueExpenseChart rows={rows} />
              <RevenueCoverageChart rows={rows} />
            </div>
            <p className="comparison-note">These compare reported totals, not net income or overall institutional financial health. Expense-to-revenue ratios show expenses as a percentage of revenue; revenue coverage shows revenue as a percentage of expenses.</p>
          </section>
          <section className="comparison-chart-group" aria-labelledby="position-heading">
            <h2 id="position-heading">Financial Position</h2>
            <div className="comparison-chart-grid">
              <AssetsLiabilitiesChart rows={rows} />
              <LiabilitiesAssetsRatioChart rows={rows} />
              <NetAssetsChart rows={rows} />
            </div>
          </section>
          <section className="comparison-chart-group" aria-labelledby="scale-heading">
            <h2 id="scale-heading">Institutional Scale</h2>
            <div className="comparison-chart-grid">
              <EnrollmentChart rows={rows} />
              <PerStudentFinanceChart rows={rows} />
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default Compare;
