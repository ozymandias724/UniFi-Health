import { useState } from "react";
import { Link } from "react-router";
import { useUniversityDirectory } from "../hooks/useUniversityDirectory";
import type { buildGradeMigration } from "../utils/buildGradeMigration";
import { integerFormatter } from "../utils/formatters";

type Change = ReturnType<typeof buildGradeMigration>["changes"][number];
const PAGE_SIZE = 20;

function MigrationResults({ changes, from, to }: { changes: Change[]; from: number; to: number }) {
  const directory = useUniversityDirectory(to);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"change" | "name">("change");
  const [page, setPage] = useState(0);
  const byId = new Map(directory.status === "success" ? directory.data.map(university => [university.unitid, university] as const) : []);
  const query = search.trim().toLowerCase();
  const rows = changes.map(change => {
    const university = byId.get(change.unitid);
    return { ...change, name: university?.inst_name ?? `Institution ${change.unitid}`, location: university ? `${university.city}, ${university.state_abbr}` : "" };
  }).filter(row => `${row.name} ${row.location}`.toLowerCase().includes(query))
    .sort((a, b) => (sort === "change" ? Math.abs(b.steps) - Math.abs(a.steps) : 0) || a.name.localeCompare(b.name) || a.unitid - b.unitid);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  return (
    <section className="migration-results">
      <h3>Matching institutions</h3>
      {directory.status === "loading" && <p role="status">Loading institution names…</p>}
      {directory.status === "error" && <p role="alert">Institution names could not be loaded. Results are shown by UNITID.</p>}
      <div className="migration-results-controls">
        <label>Search institutions <input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(0); }} /></label>
        <label>Sort by <select value={sort} onChange={event => { setSort(event.target.value === "name" ? "name" : "change"); setPage(0); }}>
          <option value="change">Largest grade change</option><option value="name">Institution name</option>
        </select></label>
      </div>
      <p role="status">{integerFormatter.format(rows.length)} matching institutions</p>
      {rows.length === 0 ? <p>No institutions match this selection and search.</p> : (
        <ul className="migration-results-list">
          {rows.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map(row => (
            <li key={row.unitid}>
              <div><strong>{row.name}</strong>{row.location && <p>{row.location}</p>}</div>
              <span>{row.from} → {row.to}</span>
              <div className="migration-results-actions">
                <Link className="btn" data-variant="secondary" to={`/?unitid=${row.unitid}&year=${to}`}>View profile</Link>
                <Link className="btn" data-variant="secondary" to={`/history?unitid=${row.unitid}&from=${from}&to=${to}`}>View history</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      {pageCount > 1 && <div className="migration-results-controls">
        <button type="button" className="btn" data-variant="secondary" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</button>
        <span>Page {currentPage + 1} of {pageCount}</span>
        <button type="button" className="btn" data-variant="secondary" disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>Next</button>
      </div>}
    </section>
  );
}
export default MigrationResults;
