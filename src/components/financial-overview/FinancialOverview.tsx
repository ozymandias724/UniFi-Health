/*
 * Composes the Explorer's financial sections from a single finance record.
 * The sections remain siblings so the page layout can space each card; the
 * category lists define which reported fields appear in the two bar charts.
 */
import { getFinancialTotals } from "../../utils/getFinancialTotals.ts";
import type { FinanceRecord } from "../../types/finance.ts";
import type { VariableMetadata } from "../../types/metadata.ts";
import FinancialSummary from "./FinancialSummary";
import RevenueCoverageDonut from "./RevenueCoverageDonut";
import CategoryChart from "./CategoryChart";
import { revenueCategories, expenseCategories } from "./financeCategories";

interface FinancialOverviewProps {
  finances: FinanceRecord;
  variables: Record<string, VariableMetadata>;
}

function FinancialOverview({ finances, variables }: FinancialOverviewProps) {
  const { revenue, expenses } = getFinancialTotals(finances);
  return (
    <>
      <RevenueCoverageDonut
        revenue={revenue}
        expenses={expenses}
      />

      <FinancialSummary finances={finances} />

      <section className="financial-overview-charts">
        <div className="container">
          <CategoryChart
            title="Revenue"
            finances={finances}
            variables={variables}
            categories={revenueCategories}
          />

          <CategoryChart
            title="Expenditures"
            finances={finances}
            variables={variables}
            categories={expenseCategories}
          />
        </div>
      </section>
    </>
  );
}

export default FinancialOverview;
