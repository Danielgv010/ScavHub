import Link from "next/link";
import { requireSession } from "@/features/auth/session";
import { getI18n } from "@/features/i18n/server";
import { listTrips } from "@/features/trips/queries";

export default async function Home() {
  const { user } = await requireSession();
  const { t } = await getI18n();
  const trips = await listTrips(user.id);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">{t.hi.replace("{name}", user.name)}</h1>
        <Link href="/trips/new" className="rounded-2xl bg-accent px-5 py-3 font-semibold text-on-accent">{t.newTrip}</Link>
      </div>
      {trips.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {trips.map((trip) => (
            <li key={trip.id}>
              <Link href={`/trips/${trip.id}`} className="block h-full rounded-3xl bg-card p-5">
                <p className="text-lg font-bold break-words">{trip.name}</p>
                <p className="line-clamp-2 text-muted">{trip.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-3xl border-2 border-dashed border-accent/40 px-6 py-12 text-center">
          <p className="text-lg font-bold">{t.noTrips}</p>
          <p className="text-muted">{t.noTripsHint}</p>
        </div>
      )}
    </>
  );
}
