import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import MigrationResults from "../components/MigrationResults";
import ReportingPeriodSelector from "../components/ReportingPeriodSelector";
import "../styles/trends.css";
import { Bar, BarChart, Cell, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SUPPORTED_YEARS } from "../config/reportingYears";
import { useAnnualData } from "../hooks/useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";
import { buildGradeMigration } from "../utils/buildGradeMigration";
import { buildSectorSummary } from "../utils/buildSectorSummary";
import { getRevenueCoverageRating } from "../utils/getFinanceColor";
import { integerFormatter, percentageFormatter } from "../utils/formatters";

const outcomes = ["improved", "unchanged", "declined"] as const;
type MigrationOutcome = typeof outcomes[number];

const grades = ["A", "B", "C", "D", "F", "N/A"] as const;
const gradeColors = [120, 105, 95, 80, 79, null].map((revenue) => getRevenueCoverageRating(revenue, 100).color);
const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = { background: "var(--bg-surface)", borderColor: "var(--border-default)", color: "var(--text-primary)" };
const formatPercent = (value: number) => `${percentageFormatter.format(value)}%`;

function Trends() {
  const [distributionMode, setDistributionMode] = useState<"percent" | "count">("percent");
  const [searchParams, setSearchParams] = useSearchParams();
  const firstYear = Math.min(...SUPPORTED_YEARS);
  const lastYear = Math.max(...SUPPORTED_YEARS);
  const from = SUPPORTED_YEARS.find((year) => year === Number(searchParams.get("from"))) ?? firstYear;
  const to = SUPPORTED_YEARS.find((year) => year === Number(searchParams.get("to"))) ?? lastYear;
  const startYear = from < to ? from : firstYear;
  const endYear = from < to ? to : lastYear;
  const years = useMemo(() => SUPPORTED_YEARS.filter((year) => year >= startYear && year <= endYear), [startYear, endYear]);
  const results = useAnnualData(years, "finance-summaries", fetchFinanceSummaries);
  const rows = useMemo(() => years.map((year) => {
    const result = results[year];
    return {
      year,
      status: result?.status ?? "loading",
      summary: result?.status === "success" ? buildSectorSummary(result.data) : null,
    };
  }), [results, years]);
  const migrationRows = useMemo(() => years.slice(1).map((year, index) => {
    const previousYear = years[index];
    const previous = results[previousYear];
    const current = results[year];
    const migration = previous?.status === "success" && current?.status === "success"
      ? buildGradeMigration(previous.data, current.data) : null;
    const percent = (count: number) => migration && migration.gradedCount > 0
      ? count / migration.gradedCount * 100 : null;
    return {
      previousYear,
      currentYear: year,
      period: `${previousYear}–${String(year).slice(-2)}`,
      improved: percent(migration?.improved.length ?? 0),
      unchanged: percent(migration?.unchanged.length ?? 0),
      declined: percent(migration?.declined.length ?? 0),
      graded: migration?.gradedCount ?? null,
      migration,
    };
  }), [results, years]);
  const migrationParam = searchParams.get("migration");
  const outcomeParam = outcomes.find(outcome => outcome === searchParams.get("outcome"));
  const selectedRow = migrationRows.find(row => `${row.previousYear}-${row.currentYear}` === migrationParam);
  const selection = selectedRow && outcomeParam ? { period: selectedRow.period, outcome: outcomeParam } : null;
  const setSelection = (nextSelection: { period: string; outcome: MigrationOutcome } | null) => {
    const row = migrationRows.find(row => row.period === nextSelection?.period);
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      if (row && nextSelection) {
        next.set("migration", `${row.previousYear}-${row.currentYear}`);
        next.set("outcome", nextSelection.outcome);
      } else {
        next.delete("migration");
        next.delete("outcome");
      }
      return next;
    });
  };
  const selectedMigration = selectedRow?.migration;
  const loadedCount = rows.filter((row) => row.status === "success").length;
  const failedYears = rows.filter((row) => row.status === "error").map((row) => row.year);
  const percentMode = distributionMode === "percent";
  const chartData = rows.map(({ year, summary }) => ({
    year,
    institutions: summary?.institutionCount ?? null,
    deficitPercent: summary?.deficitPercent ?? null,
    medianRatio: summary?.medianExpenseToRevenue ?? null,
    ...Object.fromEntries(grades.map((grade) => [grade, !summary ? null : percentMode
      ? (summary.institutionCount > 0 ? summary.gradeDistribution[grade] / summary.institutionCount * 100 : null)
      : summary.gradeDistribution[grade]])),
  }));
  const medianValues = chartData.flatMap(({ medianRatio }) => medianRatio === null ? [] : [medianRatio]);
  const medianMin = Math.max(0, Math.floor(Math.min(100, ...medianValues) / 5) * 5 - 5);
  const medianMax = Math.ceil(Math.max(100, ...medianValues) / 5) * 5 + 5;
  const populationMax = Math.max(500, Math.ceil(Math.max(0, ...chartData.map(row => row.institutions ?? 0)) / 500) * 500);
  const metrics = [
    { key: "deficitPercent", title: "Institutions with Expenses Exceeding Revenue", percent: true, note: "Percentage of institutions with valid revenue coverage data whose expenses exceed revenue." },
    { key: "medianRatio", title: "Median Expense-to-Revenue Ratio", percent: true, note: "The middle institutional ratio. Dashed line: expenses equal revenue (100%)." },
    { key: "institutions", title: "Reporting Institution Population", percent: false, note: "Institutions included in the published financial dataset; changes do not necessarily represent openings or closures." },
  ] as const;

  return (
    <main className="main trends">
      <header className="intro">
        <h1>Higher Education Trends</h1>
        <p>Explore how the financial landscape of higher education has changed over time.</p>
      </header>
      <ReportingPeriodSelector from={startYear} to={endYear} onChange={(from, to) => {
        setSearchParams((previous) => {
          const next = new URLSearchParams(previous);
          next.delete("migration");
          next.delete("outcome");
          next.set("from", String(from));
          next.set("to", String(to));
          return next;
        });
      }} />
      <section className="financial-history">
        <header>
          <h2>Revenue Coverage Trends</h2>
          {loadedCount < rows.length && <p role="status">{loadedCount} of {rows.length} reporting years loaded.</p>}
          {failedYears.length > 0 && <p role="alert">Unable to load reporting data for {failedYears.join(", ")}. Refresh the page to retry.</p>}
        </header>
        {loadedCount > 0 && (
          <div className="financial-history-grid">
            <section className="finance-metric-chart financial-history-wide">
              <div className="financial-history-preview-header">
                <h3>Revenue Coverage Grade Distribution</h3>
                <label>Display: {" "}
                  <select value={distributionMode} onChange={(event) => setDistributionMode(event.target.value === "count" ? "count" : "percent")}>
                    <option value="percent">Percentage</option>
                    <option value="count">Institution count</option>
                  </select>
                </label>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={chartData} margin={chartMargin}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                  <XAxis dataKey="year" tick={axisTick} />
                  <YAxis tick={axisTick} width={60} domain={percentMode ? [0, 100] : [0, populationMax]} ticks={percentMode ? [0, 25, 50, 75, 100] : undefined} tickFormatter={percentMode ? formatPercent : integerFormatter.format} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value: unknown) => typeof value === "number" ? (percentMode ? formatPercent(value) : integerFormatter.format(value)) : "N/A"} />
                  <Legend itemSorter={(item) => grades.findIndex((grade) => grade === item.dataKey)} />
                  {grades.map((grade, index) => <Bar key={grade} dataKey={grade} stackId="grades" fill={gradeColors[index]} isAnimationActive={false} />)}
                </BarChart>
              </ResponsiveContainer>
              <p>Grades describe annual revenue coverage, not overall institutional financial health. Percentages include institutions with unavailable grades (N/A).</p>
            </section>
            {metrics.map(({ key, title, percent, note }) => (
              <section key={key} className={`finance-metric-chart${percent ? "" : " financial-history-wide"}`}>
                <h3>{title}</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={chartData} margin={chartMargin}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                    <XAxis dataKey="year" tick={axisTick} />
                    <YAxis tick={axisTick} width={60} tickFormatter={percent ? formatPercent : integerFormatter.format} domain={key === "medianRatio" ? [medianMin, medianMax] : [0, percent ? 100 : populationMax]} ticks={key === "deficitPercent" ? [0, 25, 50, 75, 100] : key === "institutions" ? [0, populationMax / 5, populationMax * 2 / 5, populationMax * 3 / 5, populationMax * 4 / 5, populationMax] : undefined} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(value: unknown) => typeof value === "number" ? (percent ? formatPercent(value) : integerFormatter.format(value)) : "N/A"} />
                    {key === "medianRatio" && <ReferenceLine y={100} stroke="var(--text-secondary)" strokeDasharray="4 4" />}
                    <Line dataKey={key} name={title} type="linear" stroke="#94bdf8" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
                <p>{note}</p>
              </section>
            ))}
          </div>
        )}
      </section>
      <section className="financial-history">
        <header><h2>Year-over-Year Grade Changes</h2></header>
        <div className="financial-history-grid">
          <section className="finance-metric-chart financial-history-wide">
            <h3>Revenue Coverage Grade Migration</h3>
            <ResponsiveContainer width="100%" height={Math.max(180, migrationRows.length * 34 + 74)}>
              <BarChart data={migrationRows} layout="vertical" margin={chartMargin}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={axisTick} tickFormatter={formatPercent} />
                <YAxis type="category" dataKey="period" tick={axisTick} width={80} />
                <Tooltip cursor={{ fill: "rgba(255, 255, 255, 0.04)" }} contentStyle={tooltipStyle} formatter={(value: unknown) => typeof value === "number" ? formatPercent(value) : "N/A"} />
                <Legend itemSorter={(item) => ["improved", "unchanged", "declined"].findIndex(key => key === item.dataKey)} />
                {outcomes.map((outcome, index) => (
                  <Bar key={outcome} dataKey={outcome} name={outcome[0].toUpperCase() + outcome.slice(1)}
                    stackId="migration" fill={index === 1 ? "#888888" : gradeColors[[0, 5, 4][index]]} isAnimationActive={false}
                    cursor="pointer" onClick={(_entry, rowIndex) => {
                      const row = migrationRows[rowIndex];
                      if (row?.migration?.gradedCount && row.migration[outcome].length > 0) {
                        setSelection({ period: row.period, outcome });
                      }
                    }}>
                    {migrationRows.map(row => (
                      <Cell key={row.period} fillOpacity={!selection || (selection.period === row.period && selection.outcome === outcome) ? 1 : 0.3} />
                    ))}
                  </Bar>
                ))}
              </BarChart>
            </ResponsiveContainer>
            <p>Select a chart segment to inspect its reporting period and outcome.</p>
            <div className="migration-selection-controls">
              <label>Reporting period: {" "}
                <select value={selection?.period ?? ""} onChange={event => {
                  const period = event.target.value;
                  setSelection(period ? { period, outcome: selection?.outcome ?? "declined" } : null);
                }}>
                  <option value="">Select a period</option>
                  {migrationRows.filter(row => row.migration?.gradedCount).map(row => <option key={row.period} value={row.period}>{row.period}</option>)}
                </select>
              </label>
              <label>Outcome: {" "}
                <select disabled={!selection} value={selection?.outcome ?? "declined"} onChange={event => {
                  const outcome = outcomes.find(value => value === event.target.value);
                  if (selectedRow && outcome) setSelection({ period: selectedRow.period, outcome });
                }}>
                  {outcomes.map(outcome => <option key={outcome} value={outcome}>{outcome[0].toUpperCase() + outcome.slice(1)}</option>)}
                </select>
              </label>
              {selection && <button type="button" className="btn" data-variant="secondary" onClick={() => setSelection(null)}>Clear selection</button>}
            </div>
            <p>Only institutions with valid grades in both reporting years are included. Missing reporting periods are left blank.</p>
          </section>
            {selection && selectedRow && selectedMigration && (
              <MigrationResults key={`${selection.period}-${selection.outcome}`}
                outcome={selection.outcome} comparableCount={selectedMigration.gradedCount}
                from={selectedRow.previousYear} to={selectedRow.currentYear}
                changes={selectedMigration.changes.filter(change => selection.outcome === "improved" ? change.steps > 0 : selection.outcome === "declined" ? change.steps < 0 : change.steps === 0)} />
            )}
        </div>
      </section>
    </main>
  );
}

export default Trends;
