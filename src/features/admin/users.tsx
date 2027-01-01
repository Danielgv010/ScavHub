import { ActionForm } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import type { user } from "@/db/schema";
import { hasAccess } from "@/features/auth/access";
import type { Dictionary } from "@/features/i18n/dictionaries";
import { setAdmin, setApproval } from "./actions";

type User = typeof user.$inferSelect;
const button = "btn text-sm";
const danger = `${button} border border-danger/40 text-danger hover:border-danger`;

export function UserList({ t, title, users, me, empty }: { t: Dictionary; title: string; users: User[]; me: string; empty?: string }) {
  return (
    <section className="section flex flex-col gap-2">
      <h2 className="heading">{title} <span className="text-muted">({users.length})</span></h2>
      {!users.length && <p className="text-sm text-muted">{empty}</p>}
      <ul className="divide-y divide-line">
        {users.map((u) => {
          const access = hasAccess(u);
          // Admins and server members get in regardless of approval.
          const outsider = !u.isAdmin && !u.guildMember;
          const status = u.isAdmin ? t.admin : u.guildMember ? t.serverMember : t[u.approval];
          return (
            <li key={u.id} className="flex flex-wrap items-center gap-3 py-3">
              <Avatar name={u.name} image={u.image} size={40} />
              <div className="min-w-40 flex-1">
                <p className="truncate font-medium">{u.name}</p>
                <p className="text-xs text-muted">{u.username && `@${u.username} · `}{status}</p>
              </div>
              {u.id !== me && (
                <div className="flex flex-wrap gap-2">
                  {outsider && u.approval !== "approved" && (
                    <ActionForm action={setApproval.bind(null, u.id, true)} success={t.accessSaved}>
                      <button className={`${button} bg-fg text-bg`}>{t.approve}</button>
                    </ActionForm>
                  )}
                  {outsider && u.approval !== "rejected" && (
                    <ActionForm action={setApproval.bind(null, u.id, false)} success={t.accessSaved}>
                      <button className={danger}>{u.approval === "approved" ? t.revoke : t.reject}</button>
                    </ActionForm>
                  )}
                  {access && (
                    <ActionForm action={setAdmin.bind(null, u.id, !u.isAdmin)} success={t.roleSaved}>
                      <button className={u.isAdmin ? danger : `${button} control`}>{u.isAdmin ? t.removeAdmin : t.makeAdmin}</button>
                    </ActionForm>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
