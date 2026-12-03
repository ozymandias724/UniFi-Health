import {
  CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { buildFinancialHistory } from "../../utils/buildFinancialHistory";
import { compactCurrencyFormatter, currencyFormatter, percentageFormatter } from "../../utils/formatters";

const moneyTick = (value: number) => compactCurrencyFormatter.format(value);
const moneyTooltip = (value: unknown) => typeof value === "number" ? currencyFormatter.format(value) : "N/A";
const percentTick = (value: number) => `${percentageFormatter.format(value)}%`;
const percentTooltip = (value: unknown) => typeof value === "number" ? percentTick(value) : "N/A";
const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = { background: "var(--bg-surface)", borderColor: "var(--border-default)", color: "var(--text-primary)" };

function FinancialPositionHistory({ rows }: { rows: ReturnType<typeof buildFinancialHistory> }) {
  return (
    <div className="financial-history-grid">
      <section className="finance-metric-chart financial-history-wide">
        <h3>Assets vs. Liabilities</h3>
        {rows.some((row) => row.assets !== null || row.liabilities !== null) ? (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={rows} margin={chartMargin}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis dataKey="year" tick={axisTick} />
              <YAxis tick={axisTick} width={68} tickFormatter={moneyTick} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]} />
              <Tooltip formatter={moneyTooltip} contentStyle={tooltipStyle} />
              <Legend />
              <Line type="linear" dataKey="assets" name="Assets" stroke="var(--chart-primary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
              <Line type="linear" dataKey="liabilities" name="Liabilities" stroke="var(--chart-secondary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : <p>No valid reported data available for this period.</p>}
      </section>
      <section className="finance-metric-chart">
        <h3>Net Assets</h3>
        <p>Calculated as reported assets minus liabilities; not necessarily the reported equity field.</p>
        {rows.some((row) => row.netAssets !== null) ? (
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={rows} margin={chartMargin}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis dataKey="year" tick={axisTick} />
              <YAxis tick={axisTick} width={68} tickFormatter={moneyTick} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]} />
              <Tooltip formatter={moneyTooltip} contentStyle={tooltipStyle} />
              <ReferenceLine y={0} stroke="var(--text-secondary)" />
              <Line type="linear" dataKey="netAssets" name="Net assets" stroke="var(--chart-primary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : <p>No valid reported data available for this period.</p>}
      </section>
      <section className="finance-metric-chart">
        <h3>Liabilities-to-Assets Ratio</h3>
        <p>Reported liabilities as a percentage of assets. Dashed line: 100%.</p>
        {rows.some((row) => row.liabilitiesAssetsRatio !== null) ? (
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={rows} margin={chartMargin}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis dataKey="year" tick={axisTick} />
              <YAxis tick={axisTick} width={52} tickFormatter={percentTick} domain={[0, (max: number) => Math.max(100, max)]} />
              <Tooltip formatter={percentTooltip} contentStyle={tooltipStyle} />
              <ReferenceLine y={100} stroke="var(--text-secondary)" strokeDasharray="4 4" />
              <Line type="linear" dataKey="liabilitiesAssetsRatio" name="Liabilities / assets" stroke="var(--chart-primary)" strokeWidth={2} connectNulls={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : <p>No valid reported data available for this period.</p>}
      </section>
    </div>
  );
}

export default FinancialPositionHistory;
