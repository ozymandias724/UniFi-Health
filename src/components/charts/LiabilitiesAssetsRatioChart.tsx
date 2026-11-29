import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function LiabilitiesAssetsRatioChart({ rows }: FinanceChartProps) {
  const data = rows.map((row) => ({
    id: row.id,
    name: row.name,
    primary: row.assets !== null && row.assets > 0 && row.liabilities !== null && row.liabilities >= 0 ? row.liabilities / row.assets * 100 : null,
  }));
  return <MetricBarChart title="Liabilities-to-Assets Ratio" description="Reported liabilities as a percentage of assets." data={data} primaryLabel="Liabilities / assets" format="percentage" reference={100} />;
}

export default LiabilitiesAssetsRatioChart;
