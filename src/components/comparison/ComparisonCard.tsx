import { X } from "lucide-react";
import ViewProfileButton from "../financial-overview/ViewProfileButton";
import { getFinancialTotals } from "../../utils/getFinancialTotals.ts";
import FinancialSnapshotCard from "../financial-overview/FinancialSnapshotCard";
import type { ComparisonResult } from "../../types/comparison";
import RevenueCoverageDonut from "../financial-overview/RevenueCoverageDonut";

function ComparisonCard({ selection, university, finances, onRemove }: ComparisonResult & { onRemove: () => void }) {
  const institution = university.status === "success" ? university.data : null;

  return (
    <FinancialSnapshotCard
      name={institution?.inst_name ?? `Institution ${selection.unitid}`}
      location={institution ? `${institution.city}, ${institution.state_abbr}` : undefined}
      year={selection.year}
      headerAction={
        <button type="button" className="btn comparison-remove" data-variant="ghost" onClick={onRemove}
          aria-label={`Remove ${institution?.inst_name ?? `institution ${selection.unitid}`} from comparison`}>
          <X size={18} aria-hidden="true" />
        </button>
      }
      actions={institution && <ViewProfileButton {...selection} />}
    >
      {university.status === "loading" || university.status === "idle" ? (
        <p role="status">Loading university...</p>
      ) : university.status === "error" ? (
        <p role="alert">Unable to load university directory.</p>
      ) : institution ? (
        finances.status === "loading" || finances.status === "idle" ? (
            <p role="status">Loading financial data...</p>
          ) : finances.status === "error" ? (
            <p role="alert">Unable to load financial data.</p>
          ) : finances.data ? (
            <RevenueCoverageDonut {...getFinancialTotals(finances.data)} />
          ) : (
            <p>No financial data available.</p>
          )
      ) : (
        <p>Institution {selection.unitid} is unavailable for this reporting year.</p>
      )}
    </FinancialSnapshotCard>
  );
}

export default ComparisonCard;
