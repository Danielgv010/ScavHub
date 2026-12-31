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
  const label = (d: string) => new Date(d).toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  return (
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
            {free && (
              <ul className="mt-2 flex flex-wrap gap-1 text-xs">
                {days.filter((d) => free.has(d)).map((d) => (
                  <li key={d} className="rounded-lg bg-accent px-2 py-1 text-on-accent">{label(d)}</li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
