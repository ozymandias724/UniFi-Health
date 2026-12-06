const COLORS = ["#94bdf8", "#e5a26e", "#83ba9b", "#d6a5e8"];

// Preserve colors for retained institutions before assigning unused colors.
export function assignHistoricalInstitutionColors(
  unitids: readonly number[],
  previous: ReadonlyMap<number, string> = new Map(),
): ReadonlyMap<number, string> {
  if (unitids.length === previous.size && unitids.every((id) => previous.has(id))) {
    return previous;
  }
  const next = new Map<number, string>();
  for (const id of unitids) {
    const color = previous.get(id);
    if (color) next.set(id, color);
  }
  for (const id of unitids) {
    if (next.has(id)) continue;
    const color = COLORS.find((candidate) => !Array.from(next.values()).includes(candidate));
    if (color) next.set(id, color);
  }
  return next;
}
