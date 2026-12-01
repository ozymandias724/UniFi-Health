import type { ReactNode } from "react";

interface FinancialSnapshotCardProps {
  name: string;
  location?: string;
  year: number;
  children: ReactNode;
  actions?: ReactNode;
}

// Consumers supply content and actions; the card owns only presentation.
export default function FinancialSnapshotCard({
  name,
  location,
  year,
  children,
  actions,
}: FinancialSnapshotCardProps) {
  return (
    <article className="financial-snapshot-card">
      <header className="financial-snapshot-header">
        <div>
          <h2>{name}</h2>
          {location && <p>{location}</p>}
        </div>
        <p
          className="financial-snapshot-year"
          aria-label={`Reporting year: ${year}`}
        >
          {year}
        </p>
      </header>
      {children}
      {actions && (
        <footer className="financial-snapshot-footer">{actions}</footer>
      )}
    </article>
  );
}
