/*
 * Displays selected reported totals and estimated enrollment. A null value is
 * shown as N/A rather than being presented as zero.
 */
import type { FinanceRecord } from "../../types/finance.ts";
import {
  compactCurrencyFormatter,
  currencyFormatter,
  integerFormatter,
} from "../../utils/formatters";

interface FinancialSummaryProps {
  finances: FinanceRecord;
}

function FinancialSummary({ finances }: FinancialSummaryProps) {
  const metrics = [
    {
      label: "Reported Net Income",
      value: finances.income_net,
    },
    {
      label: "Total Assets",
      value: finances.assets,
    },
    {
      label: "Total Liabilities",
      value: finances.liabilities,
    },
    {
      label: "Ending Endowment",
      value: finances.endowment_end,
    },
    {
      label: "Estimated Enrollment (FTE)",
      value: finances.est_fte,
      formatter: integerFormatter,
      titleFormatter: integerFormatter,
    },
  ];

  return (
    <div className="financial-summary">
      <dl className="financial-summary-metrics">
        {metrics.map(({
          label,
          value,
          formatter = compactCurrencyFormatter,
          titleFormatter = currencyFormatter,
        }) => (
          <div key={label} className="financial-summary-metric">
            <dt>{label}</dt>
            <dd
              title={
                value != null && Number.isFinite(value)
                  ? titleFormatter.format(value)
                  : undefined
              }
            >
              {value == null || !Number.isFinite(value)
                ? "N/A"
                : formatter.format(value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default FinancialSummary;
