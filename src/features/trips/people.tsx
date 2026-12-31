import { eq } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import { Trash } from "@/components/icons";
import { db } from "@/db";
import { availability } from "@/db/schema";
import type { Dictionary } from "@/features/i18n/dictionaries";
import { removeMember, setMember } from "./actions";
import { getPeople } from "./queries";
import { RoleSwitch } from "./role-switch";
import { ROLES, type Role } from "./roles";
import { input } from "./trip-fields";


export async function People({ t, tripId, creatorId, manage }: { t: Dictionary; tripId: string; creatorId: string; manage: boolean }) {
  const { people, others } = await getPeople(tripId, creatorId);
  const rows = await db.selectDistinct({ userId: availability.userId }).from(availability).where(eq(availability.tripId, tripId));
  const sent = new Set(rows.map((r) => r.userId));

  return (
    <section className="section flex flex-col gap-4">
      <h2 className="heading">{t.people} <span className="text-muted">({people.length})</span></h2>
      <ul className="divide-y divide-line">
        {people.map((p) => {
          const creator = p.id === creatorId;
          return (
            <li key={p.id} className="enter flex flex-wrap items-center gap-3 py-3">
              <div className="flex min-w-52 flex-1 items-center gap-3">
                <Avatar name={p.name} image={p.image} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  {(creator || p.role !== "viewer") && (
                    <p className={`flex items-center gap-1.5 text-xs ${sent.has(p.id) ? "text-fg" : "text-muted"}`}>
                      <span className={`size-2 rounded-full ${sent.has(p.id) ? "bg-yes" : "border border-muted"}`} />
                      {sent.has(p.id) ? t.daysSent : t.daysPending}
                    </p>
                  )}
                </div>
                {manage && !creator && (
                  <ActionForm action={removeMember.bind(null, tripId, p.id)} success={t.removed}>
                    <button aria-label={t.remove} title={t.remove} className="grid size-9 place-items-center rounded-full border border-danger/40 text-danger transition-colors hover:border-danger hover:bg-danger/10"><Trash className="size-4" /></button>
                  </ActionForm>
                )}
              </div>
              {manage && !creator ? (
                <RoleSwitch tripId={tripId} userId={p.id} role={p.role as Role} />
              ) : (
                <span className="text-sm text-muted">
                  {creator ? t.creator : t[p.role as Role]}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {manage && (others.length ? (
        <ActionForm action={setMember.bind(null, tripId)} success={t.added} className="flex flex-col gap-2 border-t border-line pt-4 md:flex-row md:items-center">
          <select name="userId" required defaultValue="" aria-label={t.person} className={`${input} min-w-0 md:flex-1`}>
            <option value="" disabled>{t.person}</option>
            {others.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <fieldset aria-label={t.role} className="seg md:w-96">
            {ROLES.map((r) => (
              <label key={r} className="flex-1 cursor-pointer">
                <input type="radio" name="role" value={r} defaultChecked={r === "contributor"} className="peer sr-only" />
                <span className="seg-item peer-focus-visible:ring-2">{t[r]}</span>
              </label>
            ))}
          </fieldset>
          <button className="btn bg-fg text-bg">{t.add}</button>
        </ActionForm>
      ) : (
        <p className="text-sm text-muted">{t.nobody}</p>
      ))}
    </section>
  );
}
