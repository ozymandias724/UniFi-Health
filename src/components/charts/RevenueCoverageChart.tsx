import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function RevenueCoverageChart({ rows }: FinanceChartProps) {
  const data = rows.map(({ id, name, revenue, expenses }) => {
    const ratio = revenue != null && expenses != null && revenue >= 0 && expenses > 0
      ? (revenue / expenses) * 100 : NaN;
    return { id, name, primary: Number.isFinite(ratio) ? ratio : null,
      color: ratio >= 100 ? "var(--chart-remainder)" : "var(--chart-overrun)" };
  });
  return <MetricBarChart title="Revenue Coverage" description="Reported revenue as a percentage of reported expenses." data={data} primaryLabel="Revenue Coverage" format="percentage" reference={100} showValues />;
}

export default RevenueCoverageChart;
