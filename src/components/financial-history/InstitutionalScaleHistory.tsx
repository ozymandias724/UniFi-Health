import {
  CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { buildFinancialHistory } from "../../utils/buildFinancialHistory";
import { compactCurrencyFormatter, currencyFormatter, integerFormatter } from "../../utils/formatters";

const moneyTick = (value: number) => compactCurrencyFormatter.format(value);
const moneyTooltip = (value: unknown) => typeof value === "number" ? currencyFormatter.format(value) : "N/A";
const integerTick = (value: number) => integerFormatter.format(value);
const integerTooltip = (value: unknown) => typeof value === "number" ? integerTick(value) : "N/A";
const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = { background: "var(--bg-surface)", borderColor: "var(--border-default)", color: "var(--text-primary)" };

function InstitutionalScaleHistory({ rows }: { rows: ReturnType<typeof buildFinancialHistory> }) {
  return (
    <div className="financial-history-grid">
      <section className="finance-metric-chart">
        <h3>Reported FTE Enrollment</h3>
        <p>Reported full-time equivalent enrollment.</p>
        {rows.some((row) => row.fte !== null) ? (
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={rows} margin={chartMargin}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis dataKey="year" tick={axisTick} />
              <YAxis tick={axisTick} width={68} tickFormatter={integerTick} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]} />
              <Tooltip formatter={integerTooltip} contentStyle={tooltipStyle} />
              <Line type="linear" dataKey="fte" name="FTE enrollment" stroke="var(--chart-primary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : <p>No valid reported data available for this period.</p>}
      </section>
      <section className="finance-metric-chart">
        <h3>Revenue & Expenses per FTE</h3>
        <p>Institution-wide reported totals divided by reported FTE enrollment, not student-derived revenue.</p>
        {rows.some((row) => row.revenuePerFte !== null || row.expensesPerFte !== null) ? (
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={rows} margin={chartMargin}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis dataKey="year" tick={axisTick} />
              <YAxis tick={axisTick} width={68} tickFormatter={moneyTick} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]} />
              <Tooltip formatter={moneyTooltip} contentStyle={tooltipStyle} />
              <Legend />
              <Line type="linear" dataKey="revenuePerFte" name="Revenue per FTE" stroke="var(--chart-primary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
              <Line type="linear" dataKey="expensesPerFte" name="Expenses per FTE" stroke="var(--chart-secondary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : <p>No valid reported data available for this period.</p>}
      </section>
    </div>
  );
}

export default InstitutionalScaleHistory;
