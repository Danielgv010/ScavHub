"use client";
import { useI18n } from "@/features/i18n/provider";
import { Calendar } from "./calendar";

type Props = { counts: Record<string, string[]>; people: number; from?: string; to?: string; initial: string; locked?: boolean };

export function Heatmap({ counts, people, from, to, initial, locked }: Props) {
  const { t, locale } = useI18n();
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg">{t.group}</h3>
      <Calendar locale={locale} initial={initial} day={(date, n) => {
        const names = counts[date] ?? [];
        const share = people ? names.length / people : 0;
        const best = from && to && date >= from && date <= to;
        return (
          <div title={names.join(", ")} className={`h-10 rounded-lg leading-tight ${best ? (locked ? "ring-2 ring-maybe" : "ring-1 ring-fg") : ""}`}
            style={{ background: `color-mix(in srgb, var(--accent) ${share * 100}%, var(--bg))`, color: share > 0.5 ? "var(--on-accent)" : undefined }}>
            {n}<div className="text-[10px]">{names.length ? `${names.length}/${people}` : ""}</div>
          </div>
        );
      }} />
      <p className="mt-auto text-sm text-muted">{t.groupHint}</p>
    </section>
  );
}
