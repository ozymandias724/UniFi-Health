import { useRef, useState } from "react";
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
  const drag = useRef<{ pointerId: number; handle: number; period: Period } | null>(null);
  const displayed = preview ?? committed;

  function adjust(period: Period, handle: number, value: number): Period {
    return handle === 0
      ? [Math.max(0, Math.min(value, period[1] - 1)), period[1]]
      : [period[0], Math.min(lastIndex, Math.max(value, period[0] + 1))];
  }

  function commit(period: Period) {
    drag.current = null;
    setPreview(null);
    if (period[0] !== committed[0] || period[1] !== committed[1]) {
      onChange(SUPPORTED_YEARS[period[0]], SUPPORTED_YEARS[period[1]]);
    }
  }

  function cancel() {
    drag.current = null;
    setPreview(null);
  }

  return (
    <div className="reporting-period-selector" role="group" aria-label="Reporting period">
      <div className="reporting-period-heading">
        <span>Reporting period</span>
        <strong>{SUPPORTED_YEARS[displayed[0]]}–{SUPPORTED_YEARS[displayed[1]]}</strong>
      </div>
      <div className="reporting-period-track">
        <div className="reporting-period-rail" aria-hidden="true">
          <div className="reporting-period-fill" style={{ left: `${displayed[0] / lastIndex * 100}%`, right: `${(lastIndex - displayed[1]) / lastIndex * 100}%` }} />
        </div>
        {([0, 1] as const).map((handle) => (
          <input key={handle} type="range" min={0} max={lastIndex} step={1}
            value={displayed[handle]}
            aria-label={handle === 0 ? "First reporting year" : "Last reporting year"}
            aria-valuetext={String(SUPPORTED_YEARS[displayed[handle]])}
            onPointerDown={(event) => {
              if (drag.current || event.button !== 0) { event.preventDefault(); return; }
              drag.current = { pointerId: event.pointerId, handle, period: displayed };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onChange={(event) => {
              const active = drag.current;
              if (active && active.handle !== handle) return;
              const next = adjust(active?.period ?? committed, handle, Number(event.currentTarget.value));
              if (active) { active.period = next; setPreview(next); }
              else commit(next);
            }}
            onPointerUp={(event) => {
              const active = drag.current;
              if (active?.pointerId === event.pointerId) commit(active.period);
            }}
            onPointerCancel={(event) => { if (drag.current?.pointerId === event.pointerId) cancel(); }}
            onLostPointerCapture={(event) => { if (drag.current?.pointerId === event.pointerId) cancel(); }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && drag.current) { event.preventDefault(); cancel(); }
            }}
          />
        ))}
      </div>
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
