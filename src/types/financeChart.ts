/** Page-independent inputs shared by Explorer and Compare. */
export interface FinanceChartRow {
  id: string;
  name: string;
  revenue: number | null;
  expenses: number | null;
  assets: number | null;
  liabilities: number | null;
  fte: number | null;
}

export interface FinanceChartProps {
  rows: readonly FinanceChartRow[];
}
