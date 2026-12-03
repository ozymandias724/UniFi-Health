import type { ReactNode } from "react";

interface FinancialSnapshotCardProps {
  name: string;
  headingLevel?: 1 | 2;
  location?: string;
  year: number;
  headerAction?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
}

// Consumers supply content and actions; the card owns only presentation.
export default function FinancialSnapshotCard({
  name,
  headingLevel = 2,
  location,
  year,
  headerAction,
  children,
  actions,
}: FinancialSnapshotCardProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <article className="financial-snapshot-card">
      <header className="financial-snapshot-header">
        <div>
          <Heading>{name}</Heading>
          {location && <p>{location}</p>}
        </div>
        {headerAction ?? (
          <p
            className="financial-snapshot-year"
            aria-label={`Reporting year: ${year}`}
          >
            {year}
          </p>
        )}
      </header>
      {children}
      {actions && (
        <footer className="financial-snapshot-footer">{actions}</footer>
      )}
    </article>
  );
}
