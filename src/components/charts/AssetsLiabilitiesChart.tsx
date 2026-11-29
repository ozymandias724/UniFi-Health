import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function AssetsLiabilitiesChart({ rows }: FinanceChartProps) {
  const data = rows.map(({ id, name, assets, liabilities }) => ({
    id,
    name,
    primary: assets,
    secondary: liabilities,
  }));

  return (
    <MetricBarChart
      title="Assets vs. Liabilities"
      data={data}
      primaryLabel="Assets"
      secondaryLabel="Liabilities"
      format="currency"
    />
  );
}

export default AssetsLiabilitiesChart;
