import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function RevenueExpenseChart({ rows }: FinanceChartProps) {
  const data = rows.map(({ id, name, revenue, expenses }) => ({
    id,
    name,
    primary: revenue,
    secondary: expenses,
  }));

  return (
    <MetricBarChart
      title="Revenue vs. Expenses"
      data={data}
      primaryLabel="Revenue"
      secondaryLabel="Expenses"
      format="currency"
    />
  );
}

export default RevenueExpenseChart;
