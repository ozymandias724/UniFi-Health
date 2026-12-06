import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SUPPORTED_YEARS } from "../config/reportingYears";
import { useAnnualData } from "../hooks/useAnnualData";
import { fetchFinanceSummaries } from "../services/universityData";
import { buildGradeMigration } from "../utils/buildGradeMigration";
import { buildSectorSummary } from "../utils/buildSectorSummary";
import { getRevenueCoverageRating } from "../utils/getFinanceColor";
import { integerFormatter, percentageFormatter } from "../utils/formatters";

const grades = ["A", "B", "C", "D", "F", "N/A"] as const;
const gradeColors = [120, 105, 95, 80, 79, null].map((revenue) => getRevenueCoverageRating(revenue, 100).color);
const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = { background: "var(--bg-surface)", borderColor: "var(--border-default)", color: "var(--text-primary)" };
const formatPercent = (value: number) => `${percentageFormatter.format(value)}%`;

function Trends() {
  const [distributionMode, setDistributionMode] = useState<"percent" | "count">("percent");
  const results = useAnnualData(SUPPORTED_YEARS, "finance-summaries", fetchFinanceSummaries);
  const rows = useMemo(() => SUPPORTED_YEARS.map((year) => {
    const result = results[year];
    return {
      year,
      status: result?.status ?? "loading",
      summary: result?.status === "success" ? buildSectorSummary(result.data) : null,
    };
  }), [results]);
  const migrationRows = useMemo(() => SUPPORTED_YEARS.slice(1).map((year, index) => {
    const previousYear = SUPPORTED_YEARS[index];
    const previous = results[previousYear];
    const current = results[year];
    const migration = previous?.status === "success" && current?.status === "success"
      ? buildGradeMigration(previous.data, current.data) : null;
    const percent = (count: number) => migration && migration.gradedCount > 0
      ? count / migration.gradedCount * 100 : null;
    return {
      period: `${previousYear}–${String(year).slice(-2)}`,
      improved: percent(migration?.improved.length ?? 0),
      unchanged: percent(migration?.unchanged.length ?? 0),
      declined: percent(migration?.declined.length ?? 0),
      graded: migration?.gradedCount ?? null,
    };
  }), [results]);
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
                  <YAxis tick={axisTick} width={60} domain={percentMode ? [0, 100] : [0, "auto"]} tickFormatter={percentMode ? formatPercent : integerFormatter.format} />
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
                    <YAxis tick={axisTick} width={60} tickFormatter={percent ? formatPercent : integerFormatter.format} domain={[0, (max: number) => Math.max(key === "medianRatio" ? 100 : 0, max)]} />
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
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={migrationRows} layout="vertical" margin={chartMargin}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={axisTick} tickFormatter={formatPercent} />
                <YAxis type="category" dataKey="period" tick={axisTick} width={80} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value: unknown) => typeof value === "number" ? formatPercent(value) : "N/A"} />
                <Legend itemSorter={(item) => ["improved", "unchanged", "declined"].findIndex(key => key === item.dataKey)} />
                <Bar dataKey="improved" name="Improved" stackId="migration" fill={gradeColors[0]} isAnimationActive={false} />
                <Bar dataKey="unchanged" name="Unchanged" stackId="migration" fill={gradeColors[5]} isAnimationActive={false} />
                <Bar dataKey="declined" name="Declined" stackId="migration" fill={gradeColors[4]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
            <p>Only institutions with valid grades in both reporting years are included. Missing reporting periods are left blank.</p>
          </section>
        </div>
      </section>
    </main>
  );
}

export default Trends;
