"use client";
import { useState, useTransition } from "react";
import { useToast } from "@/components/toast";
import { useI18n } from "@/features/i18n/provider";
import { saveDays } from "./actions";
import { Calendar } from "./calendar";

export function Picker({ tripId, saved, min }: { tripId: string; saved: string[]; min: string }) {
  const { t, locale } = useI18n();
  const [days, setDays] = useState(() => new Set(saved.filter((d) => d >= min)));
  const toast = useToast();
  const [pending, start] = useTransition();
  const toggle = (d: string) => {
    const next = new Set(days);
    if (!next.delete(d)) next.add(d);
    setDays(next);
  };
  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-card p-4">
      <h3 className="font-bold">{t.myDays}</h3>
      <Calendar locale={locale} initial={min} day={(date, n) => (
        <button type="button" disabled={date < min} aria-pressed={days.has(date)} onClick={() => toggle(date)}
          className="h-10 w-full rounded-lg bg-bg disabled:opacity-30 aria-pressed:bg-accent aria-pressed:text-on-accent">{n}</button>
      )} />
      <div className="mt-auto flex gap-2">
        <button className="btn flex-1 bg-accent text-on-accent" disabled={pending}
          onClick={() => start(async () => {
            try { await saveDays(tripId, [...days]); toast(t.sent); } catch { toast(t.actionError, true); }
          })}>{t.send} ({days.size})</button>
        <button className="btn" onClick={() => setDays(new Set())}>{t.clearDays}</button>
      </div>
    </section>
  );
}
