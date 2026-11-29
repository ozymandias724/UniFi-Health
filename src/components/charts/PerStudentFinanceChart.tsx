import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function PerStudentFinanceChart({ rows }: FinanceChartProps) {
  const data = rows.map((row) => ({
    id: row.id,
    name: row.name,
    primary: row.fte !== null && row.fte > 0 && row.revenue !== null ? row.revenue / row.fte : null,
    secondary: row.fte !== null && row.fte > 0 && row.expenses !== null ? row.expenses / row.fte : null,
  }));
  return <MetricBarChart title="Revenue & Expenses per FTE" description="Institution-wide reported totals divided by reported FTE enrollment, not student-derived revenue." data={data} primaryLabel="Revenue per FTE" format="currency" secondaryLabel="Expenses per FTE" />;
}

export default PerStudentFinanceChart;
