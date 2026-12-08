import { useState } from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { buildSectorSummary } from "../../utils/buildSectorSummary";
import { getRevenueCoverageGradeColor, REVENUE_COVERAGE_ALL_GRADES as grades } from "../../utils/getFinanceColor";
import { integerFormatter, percentageFormatter } from "../../utils/formatters";

type SectorRow = {
  year: number;
  status: "error" | "idle" | "loading" | "success";
  summary: ReturnType<typeof buildSectorSummary> | null;
};

const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = { background: "var(--bg-surface)", borderColor: "var(--border-default)", color: "var(--text-primary)" };
const formatPercent = (value: number) => `${percentageFormatter.format(value)}%`;

function SectorTrends({ rows }: { rows: SectorRow[] }) {
  const [distributionMode, setDistributionMode] = useState<"percent" | "count">("percent");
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
                <ToggleGroup.Root
                  type="single"
                  className="segmented-control"
                  aria-label="Grade distribution display mode"
                  value={distributionMode}
                  onValueChange={(value) => {
                    if (value === "percent" || value === "count") {
                      setDistributionMode(value);
                    }
                  }}
                >
                  <ToggleGroup.Item value="percent">Percentage</ToggleGroup.Item>
                  <ToggleGroup.Item value="count">Institution count</ToggleGroup.Item>
                </ToggleGroup.Root>
              </div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={chartData} margin={chartMargin}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                  <XAxis dataKey="year" tick={axisTick} />
                  <YAxis tick={axisTick} width={60} domain={percentMode ? [0, 100] : [0, populationMax]} ticks={percentMode ? [0, 25, 50, 75, 100] : undefined} tickFormatter={percentMode ? formatPercent : integerFormatter.format} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value: unknown) => typeof value === "number" ? (percentMode ? formatPercent(value) : integerFormatter.format(value)) : "N/A"} />
                  <Legend itemSorter={(item) => grades.findIndex((grade) => grade === item.dataKey)} />
                  {grades.map((grade) => <Bar key={grade} dataKey={grade} stackId="grades" fill={getRevenueCoverageGradeColor(grade)} isAnimationActive={false} />)}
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
  );
}

export default SectorTrends;
