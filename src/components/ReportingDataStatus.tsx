import type { DataResult } from "../types/dataResult";
import type { University } from "../types/university";
import type { FinanceRecord } from "../types/finance";

interface ReportingDataStatusProps {
  year: number;
  directory: DataResult<University[]>;
  finance: DataResult<FinanceRecord | null>;
  hasValidUnitid: boolean;
  selectedUniversity: University | null | undefined;
}

function ReportingDataStatus({
  year,
  directory,
  finance,
  hasValidUnitid,
  selectedUniversity,
}: ReportingDataStatusProps) {
  return (
    <>
      {directory.status === "error" && (
        <p role="alert">
          Unable to load the university directory for {year}. Please try again.
        </p>
      )}

      {directory.status === "loading" && (
        <p role="status">Loading university directory for {year}...</p>
      )}

      {directory.status === "success" &&
        hasValidUnitid &&
        !selectedUniversity && (
          <p role="status">
            The selected university is not available in the {year} dataset. Try
            selecting another reporting year.
          </p>
        )}

      {finance.status === "error" && (
        <p role="alert">
          Unable to load financial data for {year}. Please try again.
        </p>
      )}

      {finance.status === "loading" && (
        <p role="status">Loading financial data for {year}...</p>
      )}

      {finance.status === "success" && finance.data === null && (
        <p role="status">
          No financial data is available for this university in {year}.
        </p>
      )}
    </>
  );
}

export default ReportingDataStatus;
