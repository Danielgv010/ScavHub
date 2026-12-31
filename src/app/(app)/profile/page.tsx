import { eq } from "drizzle-orm";
import { db } from "@/db";
import { placeMark } from "@/db/schema";
import { WorldMap } from "@/features/map/world-map";
import type { Status } from "@/features/map/status";
import { LanguagePicker } from "@/features/profile/language-picker";
import { getI18n } from "@/features/i18n/server";
import { Avatar } from "@/components/avatar";
import { AccountActions } from "@/features/profile/account-actions";
import { ThemePicker } from "@/features/profile/theme-picker";
import { requireSession } from "@/features/auth/session";

export default async function Profile() {
  const { user } = await requireSession();
  const { t, locale } = await getI18n();
  const marks = await db.select().from(placeMark).where(eq(placeMark.userId, user.id));
  const since = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(user.createdAt);
  return (
    <>
      <h1 className="mb-10 text-4xl md:text-5xl">{t.profile}</h1>
      <div className="grid gap-10 md:grid-cols-2 md:items-start">
        <section className="rounded-2xl border border-line bg-surface px-5">
          <div className="flex items-center gap-4 py-6">
            <Avatar name={user.name} image={user.image} size={64} />
            <div>
              <p className="font-serif text-2xl">{user.name}</p>
              <p className="text-sm text-muted">@{user.username} {t.onDiscord}</p>
            </div>
          </div>
          <p className="flex justify-between border-t border-line py-4 text-sm">
            <span className="text-muted">{t.since}</span><span>{since}</span>
          </p>
          <AccountActions />
        </section>
        <div className="flex flex-col gap-6">
          <section>
            <h2 className="mb-3 text-lg">{t.theme}</h2>
            <ThemePicker />
          </section>
          <section>
            <h2 className="mb-3 text-lg">{t.language}</h2>
            <LanguagePicker />
          </section>
        </div>
      </div>
      <div className="section mt-10">
        <WorldMap initial={Object.fromEntries(marks.map((m) => [m.code, m.status as Status]))} />
      </div>
    </>
  );
}
