import { notFound } from "next/navigation";
import { requireSession } from "@/features/auth/session";
import { getI18n } from "@/features/i18n/server";
import { deleteTrip, updateTrip } from "@/features/trips/actions";
import { People } from "@/features/trips/people";
import { getTrip } from "@/features/trips/queries";
import { can } from "@/features/trips/roles";
import { TripFields } from "@/features/trips/trip-fields";

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireSession();
  const trip = await getTrip(id, user.id);
  if (!trip) notFound();
  const { t } = await getI18n();

  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-start">
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-extrabold break-words">{trip.name}</h1>
      {trip.description && <p className="text-muted whitespace-pre-line break-words">{trip.description}</p>}
      {can(trip.access, "edit") && <details>
        <summary className="cursor-pointer font-semibold text-accent">{t.edit}</summary>
        <form action={updateTrip.bind(null, id)} className="mt-3 flex flex-col gap-3">
          <TripFields t={t} name={trip.name} description={trip.description} />
          <button className="btn bg-accent text-on-accent">{t.save}</button>
        </form>
      </details>}
      {can(trip.access, "delete") && <details>
        <summary className="cursor-pointer font-semibold text-danger">{t.deleteTrip}</summary>
        <form action={deleteTrip.bind(null, id)} className="mt-3 flex flex-col gap-3">
          <p>{t.deleteTripWarn}</p>
          <button className="btn bg-danger text-bg">{t.deleteTrip}</button>
        </form>
      </details>}
    </section>
    <People t={t} tripId={id} creatorId={trip.createdBy} manage={can(trip.access, "manage")} />
    </div>
  );
}
