import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { buildFinancialHistory } from "../../utils/buildFinancialHistory";
import {
  compactCurrencyFormatter,
  currencyFormatter,
  percentageFormatter,
} from "../../utils/formatters";

const moneyTick = (value: number) => compactCurrencyFormatter.format(value);
const percentTick = (value: number) => `${percentageFormatter.format(value)}%`;
const moneyTooltip = (value: unknown) =>
  typeof value === "number" ? currencyFormatter.format(value) : "N/A";
const percentTooltip = (value: unknown) =>
  typeof value === "number" ? percentTick(value) : "N/A";
const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = {
  background: "var(--bg-surface)",
  borderColor: "var(--border-default)",
  color: "var(--text-primary)",
};

function FinancialPerformanceHistory({
  rows,
}: {
  rows: ReturnType<typeof buildFinancialHistory>;
}) {
  const hasTotals = rows.some(
    (row) => row.revenue !== null || row.expenses !== null,
  );
  const hasBalance = rows.some((row) => row.balance !== null);
  const hasRatio = rows.some((row) => row.ratio !== null);

  return (
    <>
      {!hasTotals ? (
        <p>No reported revenue or expense data available for this period.</p>
      ) : (
        <div className="financial-history-grid">
          <section className="finance-metric-chart financial-history-wide">
            <h3>Revenue vs. Expenses</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={rows} margin={chartMargin}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-default)"
                />
                <XAxis dataKey="year" tick={axisTick} />
                <YAxis
                  tick={axisTick}
                  width={68}
                  tickFormatter={moneyTick}
                  domain={[
                    (min: number) => Math.min(0, min),
                    (max: number) => Math.max(0, max),
                  ]}
                />
                <Tooltip formatter={moneyTooltip} contentStyle={tooltipStyle} />
                <Legend />
                {/* Never connect across missing years or smooth reported values. */}
                <Line
                  type="linear"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="var(--chart-primary)"
                  strokeWidth={2}
                  connectNulls={false}
                  isAnimationActive={false}
                />
                <Line
                  type="linear"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="var(--chart-secondary)"
                  strokeWidth={2}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </section>
          <section className="finance-metric-chart">
            <h3>Revenue Above or Below Expenses</h3>
            {hasBalance ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={rows} margin={chartMargin}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-default)"
                  />
                  <XAxis dataKey="year" tick={axisTick} />
                  <YAxis
                    tick={axisTick}
                    width={68}
                    tickFormatter={moneyTick}
                    domain={[
                      (min: number) => Math.min(0, min),
                      (max: number) => Math.max(0, max),
                    ]}
                  />
                  <Tooltip
                    formatter={moneyTooltip}
                    contentStyle={tooltipStyle}
                  />
                  <ReferenceLine y={0} stroke="var(--text-secondary)" />
                  <Bar
                    dataKey="balance"
                    name="Revenue minus expenses"
                    fill="var(--chart-primary)"
                    maxBarSize={48}
                    isAnimationActive={false}
                  >
                    {/* Color describes the signed balance, not overall institutional health. */}
                    {rows.map((row) => (
                      <Cell
                        key={row.year}
                        fill={
                          row.balance === null || row.balance === 0
                            ? "var(--chart-primary)"
                            : row.balance > 0
                              ? "var(--chart-expenses)"
                              : "var(--chart-overrun)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p>No reported revenue and expense pairs available.</p>
            )}
          </section>
          <section className="finance-metric-chart">
            <h3>Expense-to-Revenue Ratio</h3>
            {hasRatio ? (
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={rows} margin={chartMargin}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-default)"
                  />
                  <XAxis dataKey="year" tick={axisTick} />
                  <YAxis
                    tick={axisTick}
                    width={52}
                    tickFormatter={percentTick}
                    domain={[0, (max: number) => Math.max(100, max)]}
                  />
                  <Tooltip
                    formatter={percentTooltip}
                    contentStyle={tooltipStyle}
                  />
                  <ReferenceLine
                    y={100}
                    stroke="var(--text-secondary)"
                    strokeDasharray="4 4"
                  />
                  <Line
                    type="linear"
                    dataKey="ratio"
                    name="Expenses as % of revenue"
                    stroke="var(--chart-secondary)"
                    strokeWidth={2}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p>No valid expense-to-revenue ratios available.</p>
            )}
            <p>Dashed line: expenses equal revenue (100%).</p>
          </section>
        </div>
      )}
      {hasTotals && (
        <p className="financial-history-note">
          Reported amounts are not inflation-adjusted. Revenue minus expenses is
          not net income. Missing or invalid values are not plotted as zero.
        </p>
      )}
    </>
  );
}

export default FinancialPerformanceHistory;
