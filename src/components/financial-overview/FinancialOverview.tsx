import { getFinancialTotals } from "../../utils/getFinancialTotals";
import type { FinanceRecord } from "../../types/finance";
import FinancialSummary from "./FinancialSummary";
import RevenueCoverageDonut from "./RevenueCoverageDonut";

export default function FinancialOverview({
  finances,
}: {
  finances: FinanceRecord;
}) {
  return (
    <>
      <RevenueCoverageDonut {...getFinancialTotals(finances)} />
      <FinancialSummary finances={finances} />
    </>
  );
}
