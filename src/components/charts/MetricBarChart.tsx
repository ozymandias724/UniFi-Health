import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine, Cell, LabelList } from "recharts";
import { compactCurrencyFormatter, currencyFormatter, integerFormatter, percentageFormatter } from "../../utils/formatters";

interface MetricBarChartProps {
  title: string;
  description?: string;
  data: { id: string; name: string; primary: number | null; secondary?: number | null; color?: string }[];
  primaryLabel: string;
  secondaryLabel?: string;
  format: "currency" | "integer" | "percentage";
  reference?: number;
  showValues?: boolean;
}

function MetricBarChart({ title, description, data, primaryLabel, secondaryLabel, format, reference, showValues = true }: MetricBarChartProps) {
  const available = data.filter((row) => row.primary !== null || row.secondary != null);
  const formatValue = (value: number, compact = false) => {
    if (format === "currency") return (compact ? compactCurrencyFormatter : currencyFormatter).format(value);
    if (format === "percentage") return `${percentageFormatter.format(value)}%`;
    return integerFormatter.format(value);
  };
  // A shared zero-based scale also accommodates negative net assets.
  const values = available.flatMap((row) => [row.primary, row.secondary].filter((value): value is number => typeof value === "number" && Number.isFinite(value)));
  const minimum = Math.min(0, ...values);
  const rawMaximum = Math.max(0, reference ?? 0, ...values);
  const maximum = format === "percentage" ? Math.max(25, Math.ceil(rawMaximum / 25) * 25) : rawMaximum;
  const span = maximum - minimum || 1;
  const position = (value: number) => ((value - minimum) / span) * 100;
  const zero = position(0);
  if (data.length === 0) return null;
  return (
    <section className="finance-metric-chart">
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {available.length === 0 ? <p>No reported data available.</p> : (
        <div className="finance-chart-responsive">
        <div className="finance-chart-scroll" tabIndex={0} role="region" aria-label={title}>
        <div className="finance-chart-plot">
        <ResponsiveContainer width="100%" height={Math.max(150, 65 + available.length * (secondaryLabel ? 58 : 44) + (secondaryLabel ? 28 : 0))}>
          <BarChart data={available} layout="vertical" margin={{ top: 20, right: showValues ? 86 : 24, bottom: 10, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-default)" />
            <XAxis type="number" tick={{ fontSize: 13, fill: "var(--text-primary)" }} domain={format === "percentage" ? [minimum, maximum || 25] : [minimum, maximum === minimum ? minimum + 1 : maximum]} tickFormatter={(value: number) => formatValue(value, true)} />
            <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 13, fill: "var(--text-primary)" }} />
            <Tooltip cursor={{ fill: "var(--bg-subtle)" }} formatter={(value) => typeof value === "number" ? formatValue(value) : "N/A"} />
            {secondaryLabel && <Legend wrapperStyle={{ fontSize: 12 }} />}
            <Bar dataKey="primary" name={primaryLabel} fill="var(--chart-primary)" maxBarSize={22}>
              {available.map((row) => <Cell key={row.id} fill={row.color ?? "var(--chart-primary)"} />)}
              {showValues && <LabelList dataKey="primary" position="right" fill="var(--text-primary)" fontSize={12} formatter={(value) => typeof value === "number" ? formatValue(value, true) : ""} />}
            </Bar>
            {secondaryLabel && <Bar dataKey="secondary" name={secondaryLabel} fill="var(--chart-secondary)" maxBarSize={22}>
              {showValues && <LabelList dataKey="secondary" position="right" fill="var(--text-primary)" fontSize={12} formatter={(value) => typeof value === "number" ? formatValue(value, true) : ""} />}
            </Bar>}
            {reference !== undefined && <ReferenceLine x={reference} stroke="currentColor" strokeDasharray="4 4" label={{ value: `${reference}%`, position: "insideTopRight", fill: "var(--text-secondary)", fontSize: 12 }} />}
          </BarChart>
        </ResponsiveContainer>
        </div>
        </div>
        <div className="finance-chart-compact">
          {reference !== undefined && <p>Dashed marker: {formatValue(reference)}</p>}
          {data.map((row) => (
            <div className="finance-compact-row" key={row.id}>
              <h4>{row.name}</h4>
              {[
                { label: primaryLabel, value: row.primary, color: row.color ?? "var(--chart-primary)" },
                ...(secondaryLabel ? [{ label: secondaryLabel, value: row.secondary, color: "var(--chart-secondary)" }] : []),
              ].map(({ label, value, color }) => (
                <div className="finance-compact-metric" key={label}>
                  <div className="finance-compact-value">
                    <span>{label}</span>
                    <strong title={value == null ? undefined : formatValue(value)}>{value == null ? "N/A" : formatValue(value, true)}</strong>
                  </div>
                  {value != null && <div className="finance-compact-track" aria-hidden="true">
                    <span className="finance-compact-bar" style={{ left: `${Math.min(zero, position(value))}%`, width: `${Math.abs(position(value) - zero)}%`, background: color }} />
                    {minimum < 0 && <span className="finance-compact-zero" style={{ left: `${zero}%` }} />}
                    {reference !== undefined && <span className="finance-compact-reference" style={{ left: `${position(reference)}%` }} />}
                  </div>}
                </div>
              ))}
            </div>
          ))}
          <div className="finance-compact-axis"><span>{formatValue(minimum, true)}</span><span>{formatValue(maximum, true)}</span></div>
        </div>
        </div>
      )}
      {data.filter((row) => row.primary === null || (secondaryLabel && row.secondary == null)).length > 0 && <p>Some selections have missing or invalid values; these are not plotted as zero.</p>}
    </section>
  );
}

export default MetricBarChart;
