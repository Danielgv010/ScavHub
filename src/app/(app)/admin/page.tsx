import { asc } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { UserList } from "@/features/admin/users";
import { requireAdmin } from "@/features/auth/session";
import { getI18n } from "@/features/i18n/server";

export default async function Admin() {
  const { user: me } = await requireAdmin();
  const { t } = await getI18n();
  const users = await db.select().from(user).orderBy(asc(user.name));
  const requests = users.filter((u) => !u.isAdmin && !u.guildMember && u.approval === "pending");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-4xl">{t.admin}</h1>
      <UserList t={t} me={me.id} title={t.requests} users={requests} empty={t.noRequests} />
      <UserList t={t} me={me.id} title={t.allUsers} users={users.filter((u) => !requests.includes(u))} />
    </div>
  );
}
