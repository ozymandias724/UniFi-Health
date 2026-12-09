import { useState } from "react";
import ResponsiveDialog from "./ResponsiveDialog";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { useReportingYear } from "../hooks/useReportingYear";
import { SUPPORTED_YEARS } from "../config/reportingYears";

import "../styles/year-selector.css";

function YearSelector() {
  const { year, setYear } = useReportingYear();
  const [open, setOpen] = useState(false);

  const currentIndex = SUPPORTED_YEARS.findIndex((supportedYear) => supportedYear === year);

  const previousYear = SUPPORTED_YEARS[currentIndex - 1];
  const nextYear = SUPPORTED_YEARS[currentIndex + 1];

  return (
    <div className="year-selector" role="group" aria-label="Reporting year">
      <button
        type="button"
        className="btn" data-variant="secondary" data-size="icon"
        aria-label="Previous reporting year"
        disabled={previousYear === undefined}
        onClick={() => {
          if (previousYear !== undefined) setYear(previousYear);
        }}
      >
        <ArrowLeft size={18} aria-hidden="true" />
      </button>

      <ResponsiveDialog
        open={open}
        onOpenChange={setOpen}
        title="Reporting year"
        trigger={
          <button type="button" className="btn year-selector__year" data-variant="ghost" aria-label={`Reporting year ${year}, choose year`}>
            {year}<ChevronDown size={14} aria-hidden="true" />
          </button>
        }
      >
        <div className="year-selector-options" role="group" aria-label="Available reporting years">
          {[...SUPPORTED_YEARS].reverse().map((option) => (
            <button
              key={option}
              type="button"
              className="btn"
              data-variant={option === year ? undefined : "secondary"}
              aria-pressed={option === year}
              onClick={() => {
                if (option !== year) setYear(option);
                setOpen(false);
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </ResponsiveDialog>

      <button
        type="button"
        className="btn" data-variant="secondary" data-size="icon"
        aria-label="Next reporting year"
        disabled={nextYear === undefined}
        onClick={() => {
          if (nextYear !== undefined) setYear(nextYear);
        }}
      >
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export default YearSelector;
