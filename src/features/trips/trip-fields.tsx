import type { Dictionary } from "@/features/i18n/dictionaries";

export const input = "w-full rounded-xl border border-accent/30 bg-bg px-3 py-2";

export function TripFields({ t, name, description }: { t: Dictionary; name?: string; description?: string }) {
  return (
    <>
      <label className="flex flex-col gap-1 font-semibold">
        {t.tripName}
        <input name="name" required maxLength={80} defaultValue={name} className={input} />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        {t.description}
        <textarea name="description" maxLength={500} rows={3} defaultValue={description} className={input} />
      </label>
    </>
  );
}
