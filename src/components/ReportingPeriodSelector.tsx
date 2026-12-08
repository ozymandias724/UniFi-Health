import * as Slider from "@radix-ui/react-slider";
import { useState } from "react";
import { SUPPORTED_YEARS } from "../config/reportingYears";
import "../styles/reporting-period-selector.css";

type Period = [number, number];
interface ReportingPeriodSelectorProps {
  from: number;
  to: number;
  onChange: (from: number, to: number) => void;
}

const lastIndex = SUPPORTED_YEARS.length - 1;

function ReportingPeriodSelector({ from, to, onChange }: ReportingPeriodSelectorProps) {
  const committed: Period = [SUPPORTED_YEARS.findIndex((year) => year === from), SUPPORTED_YEARS.findIndex((year) => year === to)];
  const [preview, setPreview] = useState<Period | null>(null);
  const [previousPeriod, setPreviousPeriod] = useState({ from, to });

  // Keep the preview until navigation supplies a new committed period.
  // External URL changes (including Back/Forward) also discard the preview.
  if (previousPeriod.from !== from || previousPeriod.to !== to) {
    setPreviousPeriod({ from, to });
    setPreview(null);
  }

  const displayed = preview ?? committed;

  function commit(period: number[]) {
    if (period[0] === committed[0] && period[1] === committed[1]) {
      setPreview(null);
      return;
    }

    setPreview([period[0], period[1]]);
    onChange(SUPPORTED_YEARS[period[0]], SUPPORTED_YEARS[period[1]]);
  }

  return (
    <div className="reporting-period-selector" role="group" aria-label="Reporting period">
      <div className="reporting-period-heading">
        <span>Reporting period</span>
        <strong>{SUPPORTED_YEARS[displayed[0]]}–{SUPPORTED_YEARS[displayed[1]]}</strong>
      </div>
      <Slider.Root
        className="reporting-period-track"
        value={displayed}
        min={0}
        max={lastIndex}
        step={1}
        minStepsBetweenThumbs={1}
        onValueChange={(values) => setPreview([values[0], values[1]])}
        onValueCommit={commit}
        onPointerCancel={() => setPreview(null)}
      >
        <Slider.Track className="reporting-period-rail">
          <Slider.Range className="reporting-period-fill" />
        </Slider.Track>
        <Slider.Thumb className="reporting-period-thumb"
          aria-label="First reporting year"
          aria-valuetext={String(SUPPORTED_YEARS[displayed[0]])} />
        <Slider.Thumb className="reporting-period-thumb"
          aria-label="Last reporting year"
          aria-valuetext={String(SUPPORTED_YEARS[displayed[1]])} />
      </Slider.Root>
      <div className="reporting-period-years" aria-hidden="true">
        {SUPPORTED_YEARS.map((year, index) => (
          <span
            key={year}
            className="reporting-period-year"
            style={{ left: `${index / lastIndex * 100}%` }}
            data-selected={index >= displayed[0] && index <= displayed[1]}
            data-endpoint={index === displayed[0] || index === displayed[1]}
          >
            {year}
          </span>
        ))}
      </div>
      <div className="reporting-period-heading">
        <span>{displayed[1] - displayed[0] + 1} reporting years</span>
        <button type="button" className="btn" data-variant="secondary" data-size="sm" onClick={() => commit([0, lastIndex])}
          disabled={displayed[0] === 0 && displayed[1] === lastIndex}>Reset range</button>
      </div>
    </div>
  );
}

export default ReportingPeriodSelector;
