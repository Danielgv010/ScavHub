export const addDays = (day: string, n: number) =>
  new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);
export const today = () => new Date().toISOString().slice(0, 10);

export type Period = { start: string; end: string; coverage: number; allFree: number };

/** Ranks periods by the share of person-days that are free, then by people free the whole time. */
export function rankPeriods(free: Set<string>[], length: number, limit = 5): Period[] {
  const days = free.flatMap((s) => [...s]).filter((d) => d >= today()).sort();
  if (!days.length) return [];
  const all: Period[] = [];
  const first = addDays(days[0], 1 - length);
  for (let start = first > today() ? first : today(); start <= days[days.length - 1]; start = addDays(start, 1)) {
    const window = Array.from({ length }, (_, i) => addDays(start, i));
    const counts = free.map((s) => window.filter((d) => s.has(d)).length);
    const total = counts.reduce((a, b) => a + b, 0);
    if (total) all.push({ start, end: window[length - 1], coverage: total / (free.length * length), allFree: counts.filter((c) => c === length).length });
  }
  all.sort((a, b) => b.coverage - a.coverage || b.allFree - a.allFree || a.start.localeCompare(b.start));
  // Skip periods that are mostly the same as a better one.
  const picked: Period[] = [];
  const apart = Math.ceil(length / 2) * 86_400_000;
  for (const p of all) {
    if (picked.every((q) => Math.abs(Date.parse(p.start) - Date.parse(q.start)) >= apart)) picked.push(p);
    if (picked.length === limit) break;
  }
  return picked;
}
