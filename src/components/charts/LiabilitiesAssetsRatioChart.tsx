import { getLiabilitiesAssetsRatio } from "../../utils/financialCalculations";
import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function LiabilitiesAssetsRatioChart({ rows }: FinanceChartProps) {
  const data = rows.map((row) => ({
    id: row.id,
    name: row.name,
    primary: getLiabilitiesAssetsRatio(row.liabilities, row.assets),
  }));
  return <MetricBarChart title="Liabilities-to-Assets Ratio" description="Reported liabilities as a percentage of assets." data={data} primaryLabel="Liabilities / assets" format="percentage" reference={100} />;
}

export default LiabilitiesAssetsRatioChart;
