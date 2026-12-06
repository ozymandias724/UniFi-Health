import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buildComparativeHistory, type HistoricalMetric } from "../../utils/buildComparativeHistory";
import type { buildFinancialHistory } from "../../utils/buildFinancialHistory";
import { compactCurrencyFormatter, currencyFormatter, integerFormatter, percentageFormatter } from "../../utils/formatters";

interface ComparativeHistoryProps {
  years: number[];
  histories: ReadonlyMap<number, ReturnType<typeof buildFinancialHistory>>;
  institutions: { id: number; name: string; color: string }[];
  loadingYears: number[];
  failedYears: number[];
  missingYearsByInstitution: ReadonlyMap<number, number[]>;
}

const axisTick = { fontSize: 13, fill: "var(--text-primary)" };
const chartMargin = { top: 12, right: 16, bottom: 8, left: 0 };
const tooltipStyle = {
  background: "var(--bg-surface)",
  borderColor: "var(--border-default)",
  color: "var(--text-primary)",
};
interface Metric {
  key: HistoricalMetric;
  title: string;
  note?: string;
  wide?: boolean;
}

const sections: { id: string; title: string; metrics: Metric[] }[] = [
  {
    id: "performance",
    title: "Financial Performance",
    metrics: [
      { key: "ratio", wide: true, title: "Expense-to-Revenue Ratio", note: "Dashed line: expenses equal revenue (100%)." },
      { key: "revenue", title: "Total Revenue" },
      { key: "expenses", title: "Total Expenses" },
      { key: "balance", wide: true, title: "Revenue Above or Below Expenses", note: "Revenue minus expenses is not net income." },
    ],
  },
  {
    id: "position",
    title: "Financial Position",
    metrics: [
      { key: "assets", title: "Total Assets" },
      { key: "liabilities", title: "Total Liabilities" },
      { key: "netAssets", title: "Net Assets", note: "Calculated as reported assets minus liabilities; not necessarily the reported equity field." },
      { key: "liabilitiesAssetsRatio", title: "Liabilities-to-Assets Ratio", note: "Reported liabilities as a percentage of assets. Dashed line: 100%." },
    ],
  },
  {
    id: "scale",
    title: "Institutional Scale",
    metrics: [
      { key: "fte", wide: true, title: "Reported FTE Enrollment", note: "Reported full-time equivalent enrollment." },
      { key: "revenuePerFte", title: "Revenue per FTE", note: "Institution-wide reported revenue divided by reported FTE enrollment, not student-derived revenue." },
      { key: "expensesPerFte", title: "Expenses per FTE", note: "Institution-wide reported expenses divided by reported FTE enrollment." },
    ],
  },
];

function ComparativeHistory({ years, histories, institutions, loadingYears, failedYears, missingYearsByInstitution }: ComparativeHistoryProps) {
  return (
    <>
      {sections.map(({ id: sectionId, title: sectionTitle, metrics }, index) => {
        if (index > 0 && loadingYears.length > 0) return null;
        const headingId = `historical-${sectionId}-heading`;
        return (
          <section key={sectionId} className="financial-history" aria-labelledby={headingId}>
            <header>
              <h2 id={headingId}>{sectionTitle}</h2>
              {index === 0 && <p>Reporting years {years[0]}–{years[years.length - 1]}.</p>}
            </header>
            {loadingYears.length > 0 ? (
              <p role="status">Loading financial history…</p>
            ) : (
              <>
                {index === 0 && failedYears.length > 0 && <p role="status">Unable to load reporting years: {failedYears.join(", ")}.</p>}
                {index === 0 && institutions.map(({ id, name }) => {
                  const missing = missingYearsByInstitution.get(id) ?? [];
                  return missing.length > 0 ? <p key={id}>{name}: No published financial summary for {missing.join(", ")}.</p> : null;
                })}
                <div className="financial-history-grid">
                  {metrics.map(({ key, title, note, wide }) => {
                    const data = buildComparativeHistory(years, histories, key);
                    const isRatio = key === "ratio" || key === "liabilitiesAssetsRatio";
                    const isEnrollment = key === "fte";
                    const hasData = data.some((row) => institutions.some(({ id }) => typeof row[String(id)] === "number"));
                    const tickFormatter = (value: number) => isRatio ? `${percentageFormatter.format(value)}%` : isEnrollment ? integerFormatter.format(value) : compactCurrencyFormatter.format(value);
                    return (
                      <section key={key} className={`finance-metric-chart${wide ? " financial-history-wide" : ""}`}>
                        <h3>{title}</h3>
                        {hasData ? (
                          <ResponsiveContainer width="100%" height={260}>
                            <LineChart data={data} margin={chartMargin}>
                              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                              <XAxis dataKey="year" tick={axisTick} />
                              <YAxis tick={axisTick} width={68} tickFormatter={tickFormatter} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(isRatio ? 100 : 0, max)]} />
                              <Tooltip contentStyle={tooltipStyle} formatter={(value: unknown) => typeof value === "number" ? (isRatio || isEnrollment ? tickFormatter(value) : currencyFormatter.format(value)) : "N/A"} />
                              <Legend itemSorter={(item) => institutions.findIndex(({ id }) => String(id) === String(item.dataKey))} />
                              {(key === "balance" || key === "netAssets") && <ReferenceLine y={0} stroke="var(--text-secondary)" />}
                              {isRatio && <ReferenceLine y={100} stroke="var(--text-secondary)" strokeDasharray="4 4" />}
                              {institutions.map(({ id, name, color }) => (
                                <Line key={id} type="linear" dataKey={String(id)} name={name} stroke={color} strokeWidth={2} connectNulls={false} isAnimationActive={false} />
                              ))}
                            </LineChart>
                          </ResponsiveContainer>
                        ) : <p>No reported data available for this metric.</p>}
                        {note && <p>{note}</p>}
                      </section>
                    );
                  })}
                </div>
                {index === 0 && <p className="financial-history-note">Reported amounts are not inflation-adjusted. Missing or invalid values are not plotted as zero.</p>}
              </>
            )}
          </section>
        );
      })}
    </>
  );
}

export default ComparativeHistory;
