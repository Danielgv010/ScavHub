import { ActionForm } from "@/components/action-form";
import { Pencil, Trash } from "@/components/icons";
import { Modal } from "@/components/modal";
import { notFound } from "next/navigation";
import { requireSession } from "@/features/auth/session";
import { getI18n } from "@/features/i18n/server";
import { deleteTrip, updateTrip } from "@/features/trips/actions";
import { Dates } from "@/features/dates/dates";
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
      <div className="flex items-start gap-2">
        <h1 className="flex-1 text-3xl font-extrabold break-words">{trip.name}</h1>
        {can(trip.access, "edit") && (
          <Modal label={t.edit} title={t.edit} icon={<Pencil />}>
            <ActionForm action={updateTrip.bind(null, id)} success={t.savedChanges} className="flex flex-col gap-3">
              <TripFields t={t} name={trip.name} description={trip.description} />
              <button className="btn bg-accent text-on-accent">{t.save}</button>
            </ActionForm>
          </Modal>
        )}
        {can(trip.access, "delete") && (
          <Modal label={t.deleteTrip} title={t.deleteTrip} icon={<Trash />} danger>
            <ActionForm action={deleteTrip.bind(null, id)} success={t.tripDeleted} className="flex flex-col gap-3">
              <p>{t.deleteTripWarn}</p>
              <button className="btn bg-danger text-bg">{t.deleteTrip}</button>
            </ActionForm>
          </Modal>
        )}
      </div>
      {trip.description && <p className="text-muted whitespace-pre-line break-words">{trip.description}</p>}
    </section>
    <People t={t} tripId={id} creatorId={trip.createdBy} manage={can(trip.access, "manage")} />
    <Dates trip={trip} userId={user.id} />
    </div>
  );
}
