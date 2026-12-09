import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { useReportingYear } from "../hooks/useReportingYear";
import { SUPPORTED_YEARS } from "../config/reportingYears";
import "../styles/year-selector.css";
import "../styles/expandable-year-selector.css";

function ExpandableYearSelector() {
  const { year, setYear } = useReportingYear();
  const [expanded, setExpanded] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pointerRef = useRef<number | null>(null);
  const currentIndex = SUPPORTED_YEARS.findIndex((supportedYear) => supportedYear === year);
  const displayedYear = preview ?? year;

  function commit(value: number) {
    setPreview(null);
    if (value !== year) setYear(value);
  }

  useEffect(() => {
    if (!expanded) return;

    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        pointerRef.current = null;
        setPreview(null);
        setExpanded(false);
      }
    }

    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [expanded]);

  return (
    <div className="expandable-year-selector" ref={rootRef} onKeyDown={(event) => {
      if (event.key === "Escape" && expanded) {
        event.preventDefault();
        pointerRef.current = null;
        setPreview(null);
        setExpanded(false);
        triggerRef.current?.focus();
      }
    }}>
      <div className="year-selector" role="group" aria-label="Reporting year">
        <button type="button" aria-label="Previous reporting year" disabled={currentIndex === 0}
          onClick={() => commit(SUPPORTED_YEARS[currentIndex - 1])}>
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <button ref={triggerRef} type="button" className="year-selector__year expandable-year-trigger"
          aria-label={`Reporting year ${year}, choose year`} aria-expanded={expanded}
          onClick={() => { setPreview(null); setExpanded(!expanded); }}>
          {year}<ChevronDown size={14} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next reporting year" disabled={currentIndex === SUPPORTED_YEARS.length - 1}
          onClick={() => commit(SUPPORTED_YEARS[currentIndex + 1])}>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
      {expanded && (
        <div className="expandable-year-panel">
          <label className="expandable-year-label">
            <span>Reporting year <strong>{displayedYear}</strong></span>
            <input type="range" min={0} max={SUPPORTED_YEARS.length - 1} step={1}
              value={SUPPORTED_YEARS.findIndex((value) => value === displayedYear)}
              aria-valuetext={String(displayedYear)}
              onPointerDown={(event) => {
                pointerRef.current = event.pointerId;
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onChange={(event) => {
                const value = SUPPORTED_YEARS[Number(event.currentTarget.value)];
                if (pointerRef.current !== null) setPreview(value);
                else commit(value);
              }}
              onPointerUp={(event) => {
                if (pointerRef.current !== event.pointerId) return;
                pointerRef.current = null;
                commit(SUPPORTED_YEARS[Number(event.currentTarget.value)]);
              }}
              onPointerCancel={() => { pointerRef.current = null; setPreview(null); }}
              onLostPointerCapture={() => { pointerRef.current = null; setPreview(null); }}
            />
          </label>
          <div className="expandable-year-endpoints" aria-hidden="true">
            <span>{SUPPORTED_YEARS[0]}</span>
            <span>{SUPPORTED_YEARS[SUPPORTED_YEARS.length - 1]}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExpandableYearSelector;
