import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buildComparativeHistory, type HistoricalMetric } from "../../utils/buildComparativeHistory";
import type { buildFinancialHistory } from "../../utils/buildFinancialHistory";
import { compactCurrencyFormatter, currencyFormatter, percentageFormatter } from "../../utils/formatters";

interface ComparativeHistoryProps {
  years: number[];
  histories: ReadonlyMap<number, ReturnType<typeof buildFinancialHistory>>;
  institutions: { id: number; name: string; color: string }[];
  loadingYears: number[];
  failedYears: number[];
  missingYearsByInstitution: ReadonlyMap<number, number[]>;
}

const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = {
  background: "var(--bg-surface)",
  borderColor: "var(--border-default)",
  color: "var(--text-primary)",
};
const metrics = [
  { key: "ratio", title: "Expense-to-Revenue Ratio" },
  { key: "revenue", title: "Total Revenue" },
  { key: "expenses", title: "Total Expenses" },
] as const satisfies readonly { key: HistoricalMetric; title: string }[];

function ComparativeHistory({ years, histories, institutions, loadingYears, failedYears, missingYearsByInstitution }: ComparativeHistoryProps) {
  return (
    <section className="financial-history" aria-labelledby="comparative-performance-heading">
      <header>
        <h2 id="comparative-performance-heading">Financial Performance</h2>
        <p>Reporting years {years[0]}–{years[years.length - 1]}.</p>
      </header>
      {loadingYears.length > 0 ? (
        <p role="status">Loading financial history…</p>
      ) : (
        <>
          {failedYears.length > 0 && <p role="status">Unable to load reporting years: {failedYears.join(", ")}.</p>}
          {institutions.map(({ id, name }) => {
            const missing = missingYearsByInstitution.get(id) ?? [];
            return missing.length > 0 ? <p key={id}>{name}: No published financial summary for {missing.join(", ")}.</p> : null;
          })}
          <div className="financial-history-grid">
            {metrics.map(({ key, title }) => {
              const data = buildComparativeHistory(years, histories, key);
              const isRatio = key === "ratio";
              const hasData = data.some((row) => institutions.some(({ id }) => typeof row[String(id)] === "number"));
              const tickFormatter = (value: number) => isRatio ? `${percentageFormatter.format(value)}%` : compactCurrencyFormatter.format(value);
              return (
                <section key={key} className="finance-metric-chart financial-history-wide">
                  <h3>{title}</h3>
                  {hasData ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={data} margin={chartMargin}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                        <XAxis dataKey="year" tick={axisTick} />
                        <YAxis tick={axisTick} width={68} tickFormatter={tickFormatter} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(isRatio ? 100 : 0, max)]} />
                        <Tooltip contentStyle={tooltipStyle} formatter={(value: unknown) => typeof value === "number" ? (isRatio ? tickFormatter(value) : currencyFormatter.format(value)) : "N/A"} />
                        <Legend />
                        {isRatio && <ReferenceLine y={100} stroke="var(--text-secondary)" strokeDasharray="4 4" />}
                        {institutions.map(({ id, name, color }) => (
                          <Line key={id} type="linear" dataKey={String(id)} name={name} stroke={color} strokeWidth={2} connectNulls={false} isAnimationActive={false} />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  ) : <p>No reported data available for this metric.</p>}
                  {isRatio && <p>Dashed line: expenses equal revenue (100%).</p>}
                </section>
              );
            })}
          </div>
          <p className="financial-history-note">Reported amounts are not inflation-adjusted. Missing or invalid values are not plotted as zero.</p>
        </>
      )}
    </section>
  );
}

export default ComparativeHistory;
