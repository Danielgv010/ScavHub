import { Avatar } from "@/components/avatar";
import type { Dictionary } from "@/features/i18n/dictionaries";
import { removeMember, setMember } from "./actions";
import { getPeople } from "./queries";
import { ROLES, type Role } from "./roles";
import { input } from "./trip-fields";

export async function People({ t, tripId, creatorId, manage }: { t: Dictionary; tripId: string; creatorId: string; manage: boolean }) {
  const { people, others } = await getPeople(tripId, creatorId);
  const roleSelect = (value: Role) => (
    <select key={value} name="role" defaultValue={value} aria-label={t.role} className={`${input} w-auto`}>
      {ROLES.map((r) => <option key={r} value={r}>{t[r]}</option>)}
    </select>
  );

  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-card p-5">
      <h2 className="text-xl font-bold">{t.people}</h2>
      <ul className="flex flex-col gap-3">
        {people.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3">
            <Avatar name={p.name} image={p.image} size={36} />
            <span className="flex-1 font-semibold">{p.name}</span>
            {p.id === creatorId ? (
              <span className="text-muted">{t.creator}</span>
            ) : manage ? (
              <>
                <form action={setMember.bind(null, tripId)} className="flex gap-2">
                  <input type="hidden" name="userId" value={p.id} />
                  {roleSelect(p.role as Role)}
                  <button className="font-semibold text-accent">{t.save}</button>
                </form>
                <form action={removeMember.bind(null, tripId, p.id)}>
                  <button className="text-danger">{t.remove}</button>
                </form>
              </>
            ) : (
              <span className="text-muted">{t[p.role as Role]}</span>
            )}
          </li>
        ))}
      </ul>
      {manage && (others.length ? (
        <form action={setMember.bind(null, tripId)} className="flex flex-wrap gap-2 border-t border-accent/30 pt-4">
          <select name="userId" required defaultValue="" aria-label={t.person} className={`${input} min-w-0 flex-1`}>
            <option value="" disabled>{t.person}</option>
            {others.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          {roleSelect("viewer")}
          <button className="rounded-xl bg-accent px-4 py-2 font-semibold text-on-accent">{t.add}</button>
        </form>
      ) : (
        <p className="text-sm text-muted">{t.nobody}</p>
      ))}
    </section>
  );
}
