import { Avatar } from "@/components/avatar";
import type { Dictionary } from "@/features/i18n/dictionaries";
import { addDays } from "./logic";

type Props = {
  t: Dictionary; locale: string; start: string; length: number;
  people: { id: string; name: string; image: string | null }[];
  byPerson: Map<string, Set<string>>;
};

/** For one period: how many of its days each person is free, and which ones. */
export function Breakdown({ t, locale, start, length, people, byPerson }: Props) {
  const days = Array.from({ length }, (_, i) => addDays(start, i));
  const label = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d).toLocaleDateString(locale, { ...o, timeZone: "UTC" });
  return (
    <>
    <p className="mt-1 flex gap-4 text-xs">
      {[["#2e9e6b", t.canGo], ["#d9605a", t.cannotGo]].map(([color, text]) => (
        <span key={color} className="flex items-center gap-1.5"><span className="size-3 rounded-full" style={{ background: color }} />{text}</span>
      ))}
    </p>
    <ul className="mt-2 flex flex-col gap-3">
      {people.map((p) => {
        const free = byPerson.get(p.id);
        return (
          <li key={p.id} className="rounded-xl bg-bg p-3">
            <div className="flex items-center gap-2">
              <Avatar name={p.name} image={p.image} size={28} />
              <span className="flex-1 font-semibold">{p.name}</span>
              {free ? <strong>{days.filter((d) => free.has(d)).length}/{length}</strong> : <span className="text-sm text-muted">{t.daysPending}</span>}
            </div>
            <ul className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
              {days.map((d) => {
                const can = free?.has(d);
                const state = !free ? t.daysPending : can ? t.canGo : t.cannotGo;
                return (
                  <li key={d} title={`${label(d, { weekday: "long", day: "numeric", month: "long" })}: ${state}`}
                    className={`rounded-lg py-1 leading-tight ${!free ? "bg-card text-muted" : can ? "bg-[#2e9e6b] text-[#0f1d29]" : "bg-[#d9605a] text-[#0f1d29]"}`}>
                    <span className="block">{label(d, { weekday: "narrow" })}</span>
                    <strong className={`block text-sm ${free && !can ? "line-through" : ""}`}>{label(d, { day: "numeric" })}</strong>
                    <span className="sr-only">{state}</span>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ul>
    </>
  );
}
