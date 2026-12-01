import type { ReactNode } from "react";
import { Link } from "react-router";
import AddToCompareButton from "../comparison/AddToCompareButton";

interface FinancialSnapshotCardProps {
  name: string;
  location?: string;
  unitid: number;
  year: number;
  children: ReactNode;
  showProfile?: boolean;
  showAddToCompare?: boolean;
}

// Map and Compare share the card shell; their parents own data availability.
export default function FinancialSnapshotCard({
  name, location, unitid, year, children,
  showProfile = true, showAddToCompare = false,
}: FinancialSnapshotCardProps) {
  return (
    <article className="financial-snapshot-card">
      <header className="financial-snapshot-header">
        <div>
          <h2>{name}</h2>
          {location && <p>{location}</p>}
        </div>
        <p className="financial-snapshot-year" aria-label={`Reporting year: ${year}`}>{year}</p>
      </header>
      {children}
      {(showProfile || showAddToCompare) && (
        <footer className="financial-snapshot-footer">
          {showProfile && (
            <Link className="btn" data-variant="secondary" to={`/?unitid=${unitid}&year=${year}`}
              aria-label={`View financial profile for ${name}, ${year}`}>
              View Profile <span aria-hidden="true">→</span>
            </Link>
          )}
          {showAddToCompare && <AddToCompareButton unitid={unitid} year={year} />}
        </footer>
      )}
    </article>
  );
}
