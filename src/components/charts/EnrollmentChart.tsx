import type { FinanceChartProps } from "../../types/financeChart";
import MetricBarChart from "./MetricBarChart";

function EnrollmentChart({ rows }: FinanceChartProps) {
  const data = rows.map((row) => ({
    id: row.id,
    name: row.name,
    primary: row.fte,
  }));
  return <MetricBarChart title="Reported FTE Enrollment" description="Reported full-time equivalent enrollment." data={data} primaryLabel="FTE enrollment" format="integer" />;
}

export default EnrollmentChart;
