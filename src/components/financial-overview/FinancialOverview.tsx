/*
 * Composes the Explorer's financial sections from a single finance record.
 * The sections remain siblings so the page layout can space each card; the
 * category lists define which reported fields appear in the two bar charts.
 */
import { getFinancialTotals } from "../../utils/getFinancialTotals.ts";
import type { FinanceRecord } from "../../types/finance.ts";
import FinancialSummary from "./FinancialSummary";
import RevenueCoverageDonut from "./RevenueCoverageDonut";

interface FinancialOverviewProps {
  finances: FinanceRecord;

}

function FinancialOverview({ finances }: FinancialOverviewProps) {
  const { revenue, expenses } = getFinancialTotals(finances);
  return (
      <section className="financial-overview-group" aria-label="Financial overview">
      <h2>Financial Overview</h2>
      <RevenueCoverageDonut
        revenue={revenue}
        expenses={expenses}
      />

      <FinancialSummary finances={finances} />

      </section>

  );
}

export default FinancialOverview;
