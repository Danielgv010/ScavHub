import { ThumbDown, ThumbUp } from "@/components/icons";
import { ActionForm } from "@/components/action-form";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { availability, dateVote } from "@/db/schema";
import { getI18n } from "@/features/i18n/server";
import { getPeople, getTrip } from "@/features/trips/queries";
import { can, type Access } from "@/features/trips/roles";
import { Breakdown } from "./breakdown";
import { lockDates, setDuration, vote } from "./actions";
import { Heatmap } from "./heatmap";
import { addDays, rankPeriods, scorePeriod, today } from "./logic";
import { Picker } from "./picker";

type Trip = NonNullable<Awaited<ReturnType<typeof getTrip>>>;

export async function Dates({ trip, userId }: { trip: Trip; userId: string }) {
  const { t, locale } = await getI18n();
  const { people } = await getPeople(trip.id, trip.createdBy);
  // Only people who can currently take part are counted.
  const eligible = people.filter((p) => can(p.id === trip.createdBy ? "creator" : (p.role as Access), "participate"));
  const names = new Map(eligible.map((p) => [p.id, p.name]));
  const rows = (await db.select().from(availability).where(eq(availability.tripId, trip.id))).filter((r) => names.has(r.userId));
  const votes = (await db.select().from(dateVote).where(eq(dateVote.tripId, trip.id))).filter((v) => names.has(v.userId));

  const byPerson = new Map<string, Set<string>>();
  const counts: Record<string, string[]> = {};
  for (const r of rows) {
    byPerson.set(r.userId, (byPerson.get(r.userId) ?? new Set()).add(r.day));
    (counts[r.day] ??= []).push(names.get(r.userId)!);
  }
  const length = trip.duration;
  const periods = length ? rankPeriods([...byPerson.values()], length) : [];
  const show = (d: string) => new Date(d).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const range = (a: string, b: string) => `${show(a)} – ${show(b)}`;
  const plan = can(trip.access, "plan");
  const participate = can(trip.access, "participate");
  const locked = trip.lockedStart;
  // The locked period must stay listed even if it drops out of the top ones.
  if (locked && length && !periods.some((p) => p.start === locked)) {
    periods.push(scorePeriod([...byPerson.values()], locked, length));
  }
  const from = locked ?? periods[0]?.start;

  return (
    <section className="section flex flex-col gap-6">
      <h2 className="heading">{t.dates}</h2>
      {/* Always mounted, so the space opens and closes smoothly. */}
      <div className={`grid transition-all duration-300 ${locked ? "grid-rows-[1fr]" : "-mb-6 grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
        {locked && length && (
        <div className="enter flex flex-wrap items-center justify-between gap-2 rounded-xl border border-maybe bg-maybe/15 px-4 py-3">
          <a href="#locked-period" className="flex-1 font-medium text-accent underline underline-offset-4">{t.locked}: {range(locked, addDays(locked, length - 1))} ↓</a>
          {plan && <ActionForm success={t.unlockedToast} action={lockDates.bind(null, trip.id, null)}><button className="control h-9 rounded-full px-4 text-sm">{t.unlock}</button></ActionForm>}
        </div>
      )}
        </div>
      </div>
      {plan ? (
        <ActionForm success={t.lengthSaved} action={setDuration.bind(null, trip.id)} className="flex flex-wrap items-center gap-2">
          <label htmlFor="duration" className="text-sm font-medium">{t.length}</label>
          <input id="duration" name="duration" type="number" min={1} max={60} required key={length} defaultValue={length ?? ""} className="field w-20" />
          <button className="btn control">{t.setLength}</button>
        </ActionForm>
      ) : (
        <p className="text-muted">{length ? `${t.length}: ${length}` : t.waitLength}</p>
      )}
      <div className="grid gap-10 md:grid-cols-2">
        {participate && <Picker key={`picker-${locked ?? "open"}`} lockedStart={locked} tripId={trip.id} saved={[...(byPerson.get(userId) ?? [])]} min={today()} />}
        <Heatmap key={`heatmap-${from}`} locked={!!locked} counts={counts} people={byPerson.size} from={from} to={from && length ? addDays(from, length - 1) : undefined} initial={from ?? today()} />
      </div>
      <h3 className="heading mt-4">{t.best}</h3>
      {!periods.length && <p className="text-muted">{length ? t.noData : t.waitLength}</p>}
      {periods.length > 0 && (!participate || locked) && <p className="-mb-3 text-sm text-muted">{!participate ? t.viewerVote : t.lockedVote}</p>}
      <ol className="divide-y divide-line border-y border-line">
        {periods.map((p, i) => {
          const mine = votes.find((v) => v.start === p.start && v.userId === userId)?.value;
          return (
            <li key={p.start} id={p.start === locked ? "locked-period" : undefined}
              className={`transition-shadow duration-500 flex scroll-mt-4 flex-wrap items-center gap-3 py-5 ${p.start === locked ? "bg-maybe/10 px-3" : ""}`}>
              {p.start === locked && <span className="enter basis-full text-sm font-medium">{t.locked}</span>}
              <strong className="basis-full font-serif text-xl font-normal sm:basis-0 sm:flex-1">{i + 1}. {range(p.start, p.end)}</strong>
              <div className="order-last flex basis-full flex-col gap-2">
                <div className="flex items-center gap-3 text-sm">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-card">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${p.coverage * 100}%` }} />
                  </div>
                  <span><strong>{Math.round(p.coverage * 100)}%</strong> {t.covered}</span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                  <span><strong>{p.allFree}/{byPerson.size}</strong> {t.allFree}</span>
                  <span><strong>{byPerson.size}/{names.size}</strong> {t.haveSent}</span>
                </div>
                <details>
                  <summary className="w-fit py-1 text-sm font-medium text-accent underline-offset-4 hover:underline">{t.who}</summary>
                  <Breakdown t={t} locale={locale} start={p.start} length={length!} people={eligible} byPerson={byPerson} />
                </details>
              </div>
              {([[1, ThumbUp, t.like], [-1, ThumbDown, t.dislike]] as const).map(([value, Thumb, label]) => (
                <ActionForm key={value} success={t.voteSaved} action={vote.bind(null, trip.id, p.start, mine === value ? 0 : value)}>
                  <button disabled={!participate || !!locked} aria-label={label} aria-pressed={mine === value} title={!participate ? t.viewerVote : locked ? t.lockedVote : label} className="control flex h-10 items-center gap-2 rounded-full px-4 text-sm">
                    <Thumb filled={mine === value} /> {votes.filter((v) => v.start === p.start && v.value === value).length}
                  </button>
                </ActionForm>
              ))}
              {plan && !locked && (
                <ActionForm success={t.lockedToast} action={lockDates.bind(null, trip.id, p.start)}><button className="btn h-10 bg-fg text-bg">{t.lock}</button></ActionForm>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
