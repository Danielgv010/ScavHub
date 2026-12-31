import { ActionForm } from "@/components/action-form";
import { requireSession } from "@/features/auth/session";
import { getI18n } from "@/features/i18n/server";
import { createTrip } from "@/features/trips/actions";
import { TripFields } from "@/features/trips/trip-fields";

export default async function NewTrip() {
  await requireSession();
  const { t } = await getI18n();
  return (
    <ActionForm success={t.tripCreated} action={createTrip} className="mx-auto flex max-w-xl flex-col gap-4">
      <h1 className="text-3xl font-extrabold">{t.newTrip}</h1>
      <TripFields t={t} />
      <button className="btn bg-accent text-on-accent">{t.create}</button>
    </ActionForm>
  );
}
