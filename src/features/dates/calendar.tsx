"use client";
import { useState } from "react";

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

/** Month grid with navigation. The caller decides how each day looks. */
export function Calendar({ locale, initial, day }: { locale: string; initial: string; day: (date: string, n: number) => React.ReactNode }) {
  const [offset, setOffset] = useState(0);
  const base = new Date(initial);
  const first = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + offset, 1));
  const y = first.getUTCFullYear(), m = first.getUTCMonth();
  const blanks = (first.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const format = (date: Date, o: Intl.DateTimeFormatOptions) => date.toLocaleDateString(locale, { ...o, timeZone: "UTC" });
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="‹" className="size-9 rounded-full text-xl hover:bg-card" onClick={() => setOffset(offset - 1)}>‹</button>
        <strong className="font-serif text-lg font-normal capitalize">{format(first, { month: "long", year: "numeric" })}</strong>
        <button type="button" aria-label="›" className="size-9 rounded-full text-xl hover:bg-card" onClick={() => setOffset(offset + 1)}>›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={`w${i}`} className="text-xs text-muted">{format(new Date(Date.UTC(2024, 0, 1 + i)), { weekday: "narrow" })}</span>
        ))}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length }, (_, i) => <div key={i} className="h-10">{day(iso(y, m, i + 1), i + 1)}</div>)}
        {/* Always six weeks, so the height stays the same every month. */}
        {Array.from({ length: 42 - blanks - length }, (_, i) => <span key={`e${i}`} className="h-10" />)}
      </div>
    </div>
  );
}
