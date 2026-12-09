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
import { getRevenueCoverageRating } from "../../utils/revenueCoverageRating";
import { getRevenueBalance } from "../../utils/financialCalculations";
import { getRevenueCoverageBreakdown } from "../../utils/getRevenueCoverageBreakdown.ts";

interface RevenueCoverageDonutProps {
  revenue: number | null;
  expenses: number | null;
}

function RevenueCoverageDonut({
  revenue: reportedRevenue,
  expenses: reportedExpenses,
}: RevenueCoverageDonutProps) {
  const coverage = getRevenueCoverageBreakdown(reportedRevenue, reportedExpenses);
  if (!coverage) {
    return (
      <div className="revenue-coverage">
        <div className="revenue-coverage-layout">
          <p className="revenue-coverage-figure">Expense-to-revenue ratio is unavailable.</p>
          <RevenueGrade revenue={reportedRevenue} expenses={reportedExpenses} />
          <RevenueFigures revenue={reportedRevenue} expenses={reportedExpenses} />
        </div>
      </div>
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
    <div className="revenue-coverage">
      <div className="revenue-coverage-layout">
        <figure className="revenue-coverage-figure">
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
            </div>
          </div>

          <figcaption>Expenses / Revenue</figcaption>
        </figure>
        <RevenueGrade revenue={revenue} expenses={expenses} />
        <RevenueFigures revenue={revenue} expenses={expenses} />
      </div>
    </div>
  );
}

// The same classification drives individual map markers and every snapshot.
function RevenueGrade({ revenue, expenses }: RevenueCoverageDonutProps) {
  const { grade, color } = getRevenueCoverageRating(revenue, expenses);
  return (
    <div className="revenue-coverage-grade">
      <span>Revenue Coverage Grade</span>
      <strong style={{ backgroundColor: color }}>{grade}</strong>
    </div>
  );
}

// Keep reported amounts visible even when a ratio cannot be calculated.
function RevenueFigures({ revenue, expenses }: Pick<RevenueCoverageDonutProps, "revenue" | "expenses">) {
  return (
    <dl className="revenue-coverage-figures">
      {([["Total Expenses", expenses], ["Total Revenue", revenue]] as const).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd title={value === null ? undefined : currencyFormatter.format(value)}>
            {value === null ? "Unavailable" : compactCurrencyFormatter.format(value)}
          </dd>
        </div>
      ))}
      <RevenueBalance revenue={revenue} expenses={expenses} />
    </dl>
  );
}

function RevenueBalance({ revenue, expenses }: Pick<RevenueCoverageDonutProps, "revenue" | "expenses">) {
  const balance = getRevenueBalance(revenue, expenses);
  const available = balance !== null;
  return (
    <div className="revenue-coverage-balance">
      <dt>Revenue less expenses</dt>
      <dd data-sign={!available ? "neutral" : balance > 0 ? "positive" : balance < 0 ? "negative" : "neutral"}
        title={available ? currencyFormatter.format(balance) : undefined}>
        {available ? `${balance > 0 ? "+" : ""}${compactCurrencyFormatter.format(balance)}` : "Unavailable"}
      </dd>
    </div>
  );
}

export default RevenueCoverageDonut;
