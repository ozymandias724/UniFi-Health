import { useState } from "react";
import { ChevronDown } from "lucide-react";
import ResponsiveDialog from "./ResponsiveDialog";
import ReportingPeriodSelector from "./ReportingPeriodSelector";

interface ReportingPeriodDialogProps {
  from: number;
  to: number;
  onChange: (from: number, to: number) => void;
}

export default function ReportingPeriodDialog({ from, to, onChange }: ReportingPeriodDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={setOpen}
      title="Reporting period"
      trigger={(
        <button type="button" className="reporting-period-trigger">
          <span>
            <span>Reporting period</span>
            <strong>{from}–{to}</strong>
          </span>
          <ChevronDown size={20} aria-hidden="true" />
        </button>
      )}
    >
      <ReportingPeriodSelector from={from} to={to} onChange={onChange} />
    </ResponsiveDialog>
  );
}
