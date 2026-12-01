import { useNavigate } from "react-router";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useFinancialHistory } from "../../hooks/useFinancialHistory";
import { useComparison } from "../../hooks/useComparison";
import { serializeComparisonSelections } from "../../utils/comparisonParams";
import { compactCurrencyFormatter, currencyFormatter, percentageFormatter } from "../../utils/formatters";

const moneyTick = (value: number) => compactCurrencyFormatter.format(value);
const percentTick = (value: number) => `${percentageFormatter.format(value)}%`;
const moneyTooltip = (value: unknown) => typeof value === "number" ? currencyFormatter.format(value) : "N/A";
const percentTooltip = (value: unknown) => typeof value === "number" ? percentTick(value) : "N/A";
const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = { background: "var(--bg-surface)", borderColor: "var(--border-default)", color: "var(--text-primary)" };

function FinancialHistory({ unitid }: { unitid: number }) {
  const { years, rows, loadingYears, failedYears, missingYears } = useFinancialHistory(unitid);
  const { replaceSelections } = useComparison();
  const navigate = useNavigate();
  const available = rows.filter((row) => row.available);
  const range = years.length > 1 ? `${years[0]}–${years[years.length - 1]}` : String(years[0] ?? "");
  const hasTotals = rows.some((row) => row.revenue !== null || row.expenses !== null);
  const hasBalance = rows.some((row) => row.balance !== null);
  const hasRatio = rows.some((row) => row.ratio !== null);

  function handleCompare() {
    // This shortcut starts a new historical comparison, rather than appending
    // to unrelated selections. Keep the sidebar and shareable URL in sync.
    const selections = available.map(({ year }) => ({ unitid, year }));
    replaceSelections(selections);
    const params = new URLSearchParams({ items: serializeComparisonSelections(selections) });
    navigate({ pathname: "/compare", search: `?${params.toString()}` });
  }

  return (
    <section className="financial-history" aria-labelledby="financial-history-heading">
      <header>
        <h2 id="financial-history-heading">Recent Financial History</h2>
        <p>Reporting years {range}. Explore changes in reported revenue and expenses over time.</p>
      </header>
      {/* Wait for the complete window before offering a comparison, so a slow
          request cannot silently omit a year from the user's selections. */}
      {loadingYears.length > 0 ? <p role="status">Loading recent financial history…</p> : (
        <>
          {failedYears.length > 0 && <p role="status">Unable to load reporting years: {failedYears.join(", ")}.</p>}
          {missingYears.length > 0 && <p>No published financial summary for {missingYears.join(", ")}.</p>}
          {!hasTotals ? <p>No reported revenue or expense data available for this period.</p> : (
            <div className="financial-history-grid">
              <section className="finance-metric-chart financial-history-wide">
                <h3>Revenue vs. Expenses</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={rows} margin={chartMargin}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                    <XAxis dataKey="year" tick={axisTick} />
                    <YAxis tick={axisTick} width={68} tickFormatter={moneyTick} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]} />
                    <Tooltip formatter={moneyTooltip} contentStyle={tooltipStyle} />
                    <Legend />
                    {/* Never connect across missing years or smooth reported values. */}
                    <Line type="linear" dataKey="revenue" name="Revenue" stroke="var(--chart-primary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
                    <Line type="linear" dataKey="expenses" name="Expenses" stroke="var(--chart-secondary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </section>
              <section className="finance-metric-chart">
                <h3>Revenue Above or Below Expenses</h3>
                {hasBalance ? <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={rows} margin={chartMargin}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                    <XAxis dataKey="year" tick={axisTick} />
                    <YAxis tick={axisTick} width={68} tickFormatter={moneyTick} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]} />
                    <Tooltip formatter={moneyTooltip} contentStyle={tooltipStyle} />
                    <ReferenceLine y={0} stroke="var(--text-secondary)" />
                    <Bar dataKey="balance" name="Revenue minus expenses" fill="var(--chart-primary)" maxBarSize={48} isAnimationActive={false}>
                      {/* Color describes the signed balance, not overall institutional health. */}
                      {rows.map((row) => <Cell key={row.year} fill={row.balance === null || row.balance === 0 ? "var(--chart-primary)" : row.balance > 0 ? "var(--chart-expenses)" : "var(--chart-overrun)"} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer> : <p>No reported revenue and expense pairs available.</p>}
              </section>
              <section className="finance-metric-chart">
                <h3>Expense-to-Revenue Ratio</h3>
                {hasRatio ? <ResponsiveContainer width="100%" height={230}>
                  <LineChart data={rows} margin={chartMargin}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                    <XAxis dataKey="year" tick={axisTick} />
                    <YAxis tick={axisTick} width={52} tickFormatter={percentTick} domain={[0, (max: number) => Math.max(100, max)]} />
                    <Tooltip formatter={percentTooltip} contentStyle={tooltipStyle} />
                    <ReferenceLine y={100} stroke="var(--text-secondary)" strokeDasharray="4 4" />
                    <Line type="linear" dataKey="ratio" name="Expenses as % of revenue" stroke="var(--chart-secondary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer> : <p>No valid expense-to-revenue ratios available.</p>}
                <p>Dashed line: expenses equal revenue (100%).</p>
              </section>
            </div>
          )}
          {hasTotals && <p className="financial-history-note">Reported amounts are not inflation-adjusted. Revenue minus expenses is not net income. Missing or invalid values are not plotted as zero.</p>}
          {available.length >= 2 ? (
            <div className="financial-history-action">
              <p>Explore these reporting years in more detail, side by side.</p>
              <button type="button" className="btn" data-variant="primary" onClick={handleCompare}>Compare {available.length === years.length ? range : available.map(({ year }) => year).join(", ")}</button>
            </div>
          ) : <p>At least two available reporting years are needed for a historical comparison.</p>}
        </>
      )}
    </section>
  );
}

export default FinancialHistory;
