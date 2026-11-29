/*
 * Compares expenses with revenue using the selected institution's reported
 * totals. The main ring splits revenue into expenses within revenue and any
 * remainder; an outer ring highlights expenses above revenue. The overrun
 * ring is capped at one full circle, while the text reports the full amount.
 *
 * This is a comparison of reported totals, not net income or an assessment
 * of overall financial health. Invalid inputs show an unavailable message.
 */
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { compactCurrencyFormatter, currencyFormatter, percentageFormatter } from "../../utils/formatters";
import { getRevenueCoverage } from "../../utils/getRevenueCoverage.ts";

interface RevenueCoverageDonutProps {
  revenue: number | null;
  expenses: number | null;
  compact?: boolean;
}

function RevenueCoverageDonut({
  revenue: reportedRevenue,
  expenses: reportedExpenses,
  compact = false,
}: RevenueCoverageDonutProps) {
  const coverage = getRevenueCoverage(reportedRevenue, reportedExpenses);
  if (!coverage) {
    return (
      <section className={`revenue-coverage${compact ? " revenue-coverage--compact" : ""}`}>
        <div className="container">
          <h3>Expense-to-Revenue Ratio</h3>
          <p>Expense-to-revenue ratio is unavailable for this institution.</p>
        </div>
      </section>
    );
  }

  const {
    revenue,
    expenses,
    expenseShare,
    exceededRevenue,
    expenseWithinRevenue,
    revenueAboveExpenses,
    overrunShare,
  } = coverage;

  const amountFormatter = compact ? compactCurrencyFormatter : currencyFormatter;

  const chartData = [
    {
      name: "Expenses within revenue",
      value: expenseWithinRevenue,
      fill: "var(--chart-expenses)",
    },
    {
      name: "Revenue above expenses",
      value: revenueAboveExpenses,
      fill: "var(--chart-remainder)",
    },
  ];

  return (
    <section className={`revenue-coverage${compact ? " revenue-coverage--compact" : ""}`}>
      <div className="container">
        <h3>Expense-to-Revenue Ratio</h3>

        <div className="revenue-coverage-layout">
          <div
            className="revenue-coverage-chart"
            role="img"
            aria-label={`Expenses are ${percentageFormatter.format(
              expenseShare * 100,
            )}% of reported revenue.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                {exceededRevenue && (
                  <Pie
                    data={[
                      {
                        name: "Expenses above revenue",
                        value: overrunShare,
                        fill: "var(--chart-overrun)",
                      },
                      {
                        name: "Remaining overrun scale",
                        value: 1 - overrunShare,
                        fill: "transparent",
                      },
                    ]}
                    dataKey="value"
                    nameKey="name"
                    startAngle={90}
                    endAngle={-270}
                    innerRadius="91%"
                    outerRadius="99%"
                    stroke="none"
                    tooltipType="none"
                  />
                )}

                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="68%"
                  outerRadius="90%"
                  paddingAngle={1}
                  stroke="none"
                />

                <Tooltip
                  formatter={(value) =>
                    currencyFormatter.format(Number(value ?? 0))
                  }
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="revenue-coverage-center" aria-hidden="true">
              <strong>{percentageFormatter.format(expenseShare * 100)}%</strong>
              <span>expenses of revenue</span>
            </div>
          </div>

          <div className="revenue-coverage-details">
            <dl>
              <div>
                <dt>Total Revenue</dt>
                <dd title={currencyFormatter.format(revenue)}>{amountFormatter.format(revenue)}</dd>
              </div>
              <div>
                <dt>Total Expenses</dt>
                <dd title={currencyFormatter.format(expenses)}>{amountFormatter.format(expenses)}</dd>
              </div>
            </dl>

            <p>
              {exceededRevenue
                ? `Reported expenses exceed revenue by ${amountFormatter.format(
                    expenses - revenue,
                  )}.`
                : `Revenue above reported expenses: ${amountFormatter.format(
                    revenueAboveExpenses,
                  )}.`}
            </p>
          </div>
        </div>

        {!compact && <p className="revenue-coverage-note">
          This compares reported totals, not net income or overall institutional
          financial health.
        </p>}
      </div>
    </section>
  );
}

export default RevenueCoverageDonut;
