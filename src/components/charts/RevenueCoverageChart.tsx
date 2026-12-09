import { getRevenueCoverageRatio } from "../../utils/getRevenueCoverageRatio.ts";
import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function RevenueCoverageChart({ rows }: FinanceChartProps) {
  const data = rows.map(({ id, name, revenue, expenses }) => {
    const ratio = getRevenueCoverageRatio(revenue, expenses);
    return { id, name, primary: ratio,
      color: ratio !== null && ratio >= 100 ? "var(--chart-remainder)" : "var(--chart-overrun)" };
  });
  return <MetricBarChart title="Revenue Coverage" description="Reported revenue as a percentage of reported expenses." data={data} primaryLabel="Revenue Coverage" format="percentage" reference={100} showValues />;
}

export default RevenueCoverageChart;
