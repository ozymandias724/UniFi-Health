import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function NetAssetsChart({ rows }: FinanceChartProps) {
  const data = rows.map((row) => ({
    id: row.id,
    name: row.name,
    primary: row.assets !== null && row.liabilities !== null ? row.assets - row.liabilities : null,
  }));
  return <MetricBarChart title="Net Assets" description="Calculated as reported assets minus liabilities; not necessarily the reported equity field." data={data} primaryLabel="Net assets" format="currency" />;
}

export default NetAssetsChart;
