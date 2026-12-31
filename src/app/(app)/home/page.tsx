import Link from "next/link";
import { Scene } from "@/components/scene";
import { requireSession } from "@/features/auth/session";
import { getI18n } from "@/features/i18n/server";
import { listTrips } from "@/features/trips/queries";

export default async function Home() {
  const { user } = await requireSession();
  const { t, locale } = await getI18n();
  const date = (d: string) => new Date(d).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const trips = await listTrips(user.id);
  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl break-words md:text-5xl">{t.hi.replace("{name}", user.name)}</h1>
        <Link href="/trips/new" className="btn bg-fg text-bg">{t.newTrip}</Link>
      </div>
      {trips.length ? (
        <ul className="grid gap-6 sm:grid-cols-2">
          {trips.map((trip) => (
            <li key={trip.id}>
              <Link href={`/trips/${trip.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-(--hint) bg-surface shadow-sm transition hover:border-accent hover:shadow-lg">
                <Scene seed={trip.id} className="h-40 w-full" />
                <div className="flex flex-1 flex-col p-5">
                <p className="font-serif text-2xl break-words group-hover:text-accent">{trip.name}</p>
                <p className="mt-1 mb-4 line-clamp-2 text-muted">{trip.description}</p>
                <p className="mt-auto border-t border-line pt-3 text-sm font-medium">
                  {trip.lockedStart ? date(trip.lockedStart) : t.datesOpen}
                  {trip.duration && <span className="float-right text-muted">{trip.duration} {t.days}</span>}
                </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-line bg-surface py-20 text-center">
          <p className="font-serif text-2xl">{t.noTrips}</p>
          <p className="text-muted">{t.noTripsHint}</p>
        </div>
      )}
    </>
  );
}
