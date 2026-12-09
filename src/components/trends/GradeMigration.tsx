import { STANDARD_CHART_MARGIN } from "../../utils/chartPresentation";
import { Bar, BarChart, Cell, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { buildGradeMigration } from "../../utils/buildGradeMigration";
import { getRevenueCoverageGradeColor } from "../../utils/revenueCoverageRating";
import { percentageFormatter } from "../../utils/formatters";
import MigrationResults from "../MigrationResults";

export const outcomes = ["improved", "unchanged", "declined"] as const;
export type MigrationSelection = { period: string; outcome: typeof outcomes[number] };
type MigrationRow = {
  previousYear: number;
  currentYear: number;
  period: string;
  improved: number | null;
  unchanged: number | null;
  declined: number | null;
  graded: number | null;
  migration: ReturnType<typeof buildGradeMigration> | null;
};

const formatPercent = (value: number) => `${percentageFormatter.format(value)}%`;

function GradeMigration({ migrationRows, selection, selectedRow, setSelection }: {
  migrationRows: MigrationRow[];
  selection: MigrationSelection | null;
  selectedRow: MigrationRow | undefined;
  setSelection: (selection: MigrationSelection | null) => void;
}) {
  const selectedMigration = selectedRow?.migration;
  return (
      <section className="financial-history">
        <header><h2>Year-over-Year Grade Changes</h2></header>
        <div className="financial-history-grid">
          <section className="finance-metric-chart financial-history-wide">
            <h3>Revenue Coverage Grade Migration</h3>
            <ResponsiveContainer width="100%" height={Math.max(180, migrationRows.length * 34 + 74)}>
              <BarChart data={migrationRows} layout="vertical" margin={STANDARD_CHART_MARGIN}>
                <CartesianGrid />
                <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} fontSize={13} tickFormatter={formatPercent} />
                <YAxis type="category" dataKey="period" fontSize={13} width={80} />
                <Tooltip formatter={(value: unknown) => typeof value === "number" ? formatPercent(value) : "N/A"} />
                <Legend itemSorter={(item) => ["improved", "unchanged", "declined"].findIndex(key => key === item.dataKey)} />
                {outcomes.map((outcome, index) => (
                  <Bar key={outcome} dataKey={outcome} name={outcome[0].toUpperCase() + outcome.slice(1)}
                    stackId="migration" fill={index === 1 ? "#888888" : getRevenueCoverageGradeColor(index === 0 ? "A" : "F")} isAnimationActive={false}
                    cursor="pointer" onClick={(_entry, rowIndex) => {
                      const row = migrationRows[rowIndex];
                      if (row?.migration?.gradedCount && row.migration[outcome].length > 0) {
                        setSelection({ period: row.period, outcome });
                      }
                    }}>
                    {migrationRows.map(row => (
                      <Cell key={row.period} fillOpacity={!selection || (selection.period === row.period && selection.outcome === outcome) ? 1 : 0.3} />
                    ))}
                  </Bar>
                ))}
              </BarChart>
            </ResponsiveContainer>
            <p>Select a chart segment to inspect its reporting period and outcome.</p>
            <div className="migration-selection-controls">
              <label>Reporting period: {" "}
                <select value={selection?.period ?? ""} onChange={event => {
                  const period = event.target.value;
                  setSelection(period ? { period, outcome: selection?.outcome ?? "declined" } : null);
                }}>
                  <option value="">Select a period</option>
                  {migrationRows.filter(row => row.migration?.gradedCount).map(row => <option key={row.period} value={row.period}>{row.period}</option>)}
                </select>
              </label>
              <label>Outcome: {" "}
                <select disabled={!selection} value={selection?.outcome ?? "declined"} onChange={event => {
                  const outcome = outcomes.find(value => value === event.target.value);
                  if (selectedRow && outcome) setSelection({ period: selectedRow.period, outcome });
                }}>
                  {outcomes.map(outcome => <option key={outcome} value={outcome}>{outcome[0].toUpperCase() + outcome.slice(1)}</option>)}
                </select>
              </label>
              {selection && <button type="button" className="btn" data-variant="secondary" onClick={() => setSelection(null)}>Clear selection</button>}
            </div>
            <p>Only institutions with valid grades in both reporting years are included. Missing reporting periods are left blank.</p>
          </section>
            {selection && selectedRow && selectedMigration && (
              <MigrationResults key={`${selection.period}-${selection.outcome}`}
                outcome={selection.outcome} comparableCount={selectedMigration.gradedCount}
                from={selectedRow.previousYear} to={selectedRow.currentYear}
                changes={selectedMigration.changes.filter(change => selection.outcome === "improved" ? change.steps > 0 : selection.outcome === "declined" ? change.steps < 0 : change.steps === 0)} />
            )}
        </div>
      </section>
  );
}

export default GradeMigration;
