import ViewProfileButton from "../financial-overview/ViewProfileButton";
import CompareInstitutionLink from "../comparison/CompareInstitutionLink";
import type { University } from "../../types/university.ts";
import RevenueCoverageDonut from "../financial-overview/RevenueCoverageDonut";
import FinancialSnapshotCard from "../financial-overview/FinancialSnapshotCard";
import { useReportingYear } from "../../hooks/useReportingYear";

interface UniversityPopupProps {
  university: University;
  revenue: number | null;
  expenses: number | null;
}

export default function UniversityPopup({ university, revenue, expenses }: UniversityPopupProps) {
  const { year } = useReportingYear();
  return (
    <div className="university-popup">
      <FinancialSnapshotCard
        name={university.inst_name}
        location={`${university.city}, ${university.state_abbr}`}
        year={year}
        actions={<>
          <ViewProfileButton unitid={university.unitid} year={year} />
          <CompareInstitutionLink unitid={university.unitid} year={year} />
        </>}
      >
        <RevenueCoverageDonut revenue={revenue} expenses={expenses} />
      </FinancialSnapshotCard>
    </div>
  );
}
