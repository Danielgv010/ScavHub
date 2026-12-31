import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Pencil, Trash } from "@/components/icons";
import { Modal } from "@/components/modal";
import { requireSession } from "@/features/auth/session";
import { Dates } from "@/features/dates/dates";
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
    <div className="flex flex-col gap-6">
      <header className="overflow-hidden rounded-3xl bg-card">
        <div aria-hidden className="relative h-20 overflow-hidden">
          <div className="absolute top-5 right-10 size-12 rounded-full bg-bg" />
          <div className="absolute inset-x-0 bottom-0 h-7 bg-accent" />
        </div>
        <div className="flex flex-wrap items-start gap-3 p-6">
          <div className="min-w-0 flex-1 basis-56">
            <h1 className="text-3xl font-extrabold break-words md:text-4xl">{trip.name}</h1>
            {trip.description && <p className="mt-2 text-muted whitespace-pre-line break-words">{trip.description}</p>}
          </div>
          <div className="flex gap-2 [&>button]:bg-bg">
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
        </div>
      </header>
      <People t={t} tripId={id} creatorId={trip.createdBy} manage={can(trip.access, "manage")} />
      <Dates trip={trip} userId={user.id} />
    </div>
  );
}
