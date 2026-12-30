import { getI18n } from "@/features/i18n/server";
import { requireSession } from "@/features/auth/session";

export default async function Home() {
  const { user } = await requireSession();
  const { t } = await getI18n();
  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold">{t.hi.replace("{name}", user.name)}</h1>
      <div className="rounded-3xl border-2 border-dashed border-accent/40 px-6 py-12 text-center">
        <p className="text-lg font-bold">{t.noTrips}</p>
        <p className="text-muted">{t.noTripsHint}</p>
      </div>
    </>
  );
}
