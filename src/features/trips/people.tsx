import { eq } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import { Trash } from "@/components/icons";
import { db } from "@/db";
import { availability } from "@/db/schema";
import type { Dictionary } from "@/features/i18n/dictionaries";
import { removeMember, setMember } from "./actions";
import { getPeople } from "./queries";
import { ROLES, type Role } from "./roles";
import { input } from "./trip-fields";

const segments = "flex gap-1 rounded-xl bg-card p-1 text-xs font-semibold";
const segment = "flex h-8 w-full items-center justify-center rounded-lg px-1 transition-colors duration-300";

export async function People({ t, tripId, creatorId, manage }: { t: Dictionary; tripId: string; creatorId: string; manage: boolean }) {
  const { people, others } = await getPeople(tripId, creatorId);
  const rows = await db.selectDistinct({ userId: availability.userId }).from(availability).where(eq(availability.tripId, tripId));
  const sent = new Set(rows.map((r) => r.userId));

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-card p-5">
      <h2 className="text-xl font-bold">{t.people} <span className="text-muted">({people.length})</span></h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((p) => {
          const creator = p.id === creatorId;
          return (
            <li key={p.id} className="enter flex flex-col gap-3 rounded-2xl bg-bg p-3">
              <div className="flex items-center gap-3">
                <Avatar name={p.name} image={p.image} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  {(creator || p.role !== "viewer") && (
                    <p className={`flex items-center gap-1.5 text-xs ${sent.has(p.id) ? "text-accent" : "text-muted"}`}>
                      <span className={`size-2 rounded-full ${sent.has(p.id) ? "bg-accent" : "border border-muted"}`} />
                      {sent.has(p.id) ? t.daysSent : t.daysPending}
                    </p>
                  )}
                </div>
                {manage && !creator && (
                  <ActionForm action={removeMember.bind(null, tripId, p.id)} success={t.removed}>
                    <button aria-label={t.remove} title={t.remove} className="grid size-9 place-items-center rounded-full text-danger hover:bg-card"><Trash className="size-4" /></button>
                  </ActionForm>
                )}
              </div>
              {manage && !creator ? (
                <ActionForm action={setMember.bind(null, tripId)} success={t.roleSaved} className={`mt-auto ${segments}`}>
                  <input type="hidden" name="userId" value={p.id} />
                  {ROLES.map((r) => (
                    <button key={r} name="role" value={r} aria-pressed={p.role === r}
                      className={`${segment} aria-pressed:bg-accent aria-pressed:text-on-accent`}>{t[r]}</button>
                  ))}
                </ActionForm>
              ) : (
                <span className="mt-auto self-start rounded-full bg-card px-3 py-1 text-xs font-semibold">
                  {creator ? t.creator : t[p.role as Role]}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {manage && (others.length ? (
        <ActionForm action={setMember.bind(null, tripId)} success={t.added} className="flex flex-col gap-2 border-t border-accent/30 pt-4 md:flex-row md:items-center">
          <select name="userId" required defaultValue="" aria-label={t.person} className={`${input} min-w-0 md:flex-1`}>
            <option value="" disabled>{t.person}</option>
            {others.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <fieldset aria-label={t.role} className={`${segments} !bg-bg md:w-96`}>
            {ROLES.map((r) => (
              <label key={r} className="flex-1 cursor-pointer">
                <input type="radio" name="role" value={r} defaultChecked={r === "contributor"} className="peer sr-only" />
                <span className={`${segment} peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:ring-2`}>{t[r]}</span>
              </label>
            ))}
          </fieldset>
          <button className="h-10 rounded-xl bg-accent px-5 font-semibold text-on-accent">{t.add}</button>
        </ActionForm>
      ) : (
        <p className="text-sm text-muted">{t.nobody}</p>
      ))}
    </section>
  );
}
