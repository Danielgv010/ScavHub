"use client";
import { useState, useTransition } from "react";
import { useToast } from "@/components/toast";
import { useI18n } from "@/features/i18n/provider";
import { saveDays } from "./actions";
import { Calendar } from "./calendar";

export function Picker({ tripId, saved, min, lockedStart }: { tripId: string; saved: string[]; min: string; lockedStart: string | null }) {
  const locked = lockedStart !== null;
  const { t, locale } = useI18n();
  const [days, setDays] = useState(() => new Set(saved.filter((d) => locked || d >= min)));
  const toast = useToast();
  const [pending, start] = useTransition();
  const toggle = (d: string) => {
    const next = new Set(days);
    if (!next.delete(d)) next.add(d);
    setDays(next);
  };
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg">{t.myDays}</h3>
      <Calendar locale={locale} initial={lockedStart ?? min} day={(date, n) => (
        <button type="button" disabled={locked || date < min} aria-pressed={days.has(date)} onClick={() => toggle(date)}
          className="mx-auto block size-10 rounded-full border border-transparent transition-colors enabled:border-(--hint) enabled:hover:border-accent enabled:hover:bg-(--wash) disabled:text-muted disabled:opacity-40 aria-pressed:disabled:opacity-100 aria-pressed:bg-accent! aria-pressed:text-on-accent">{n}</button>
      )} />
      {locked ? (
        <p className="enter mt-auto text-sm text-muted">{t.lockedHint}</p>
      ) : (
      <div className="enter mt-auto flex gap-2">
        <button className="btn flex-1 bg-fg text-bg" disabled={pending}
          onClick={() => start(async () => {
            try { await saveDays(tripId, [...days]); toast(t.sent); } catch { toast(t.actionError, true); }
          })}>{t.send} ({days.size})</button>
        <button className="btn control" onClick={() => setDays(new Set())}>{t.clearDays}</button>
      </div>
      )}
    </section>
  );
}
