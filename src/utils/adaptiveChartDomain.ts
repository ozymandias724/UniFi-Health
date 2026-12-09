// Recharts supplies the extrema of the plotted series, not the year labels.
// Include meaningful reference values before padding and rounding the range.
export function adaptiveChartDomain(
  [dataMin, dataMax]: readonly [number, number],
  reference?: number,
): [number, number] {
  if (!Number.isFinite(dataMin) || !Number.isFinite(dataMax) || dataMin > dataMax) {
    return [0, reference === 100 ? 100 : 1];
  }
  const min = reference === undefined ? dataMin : Math.min(dataMin, reference);
  const max = reference === undefined ? dataMax : Math.max(dataMax, reference);
  // At least 5% of the magnitude on either side, even for flat series.
  const padding = Math.max((max - min) * 0.1, Math.max(Math.abs(min), Math.abs(max)) * 0.05, 1);
  const low = min - padding;
  const high = max + padding;
  const roughStep = (high - low) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step = ([1, 2, 5, 10].find((n) => n * magnitude >= roughStep) ?? 10) * magnitude;
  return [
    min >= 0 ? Math.max(0, Math.floor(low / step) * step) : Math.floor(low / step) * step,
    Math.ceil(high / step) * step,
  ];
}
