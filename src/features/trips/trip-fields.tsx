import type { Dictionary } from "@/features/i18n/dictionaries";

export const input = "field w-full";

export function TripFields({ t, name, description }: { t: Dictionary; name?: string; description?: string }) {
  return (
    <>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t.tripName}
        <input name="name" required maxLength={80} defaultValue={name} className={input} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t.description}
        <textarea name="description" maxLength={500} rows={3} defaultValue={description} className={input} />
      </label>
    </>
  );
}
