"use client";
import { useRouter } from "next/navigation";
import { useI18n } from "@/features/i18n/provider";

export function LanguagePicker() {
  const { t, choice } = useI18n();
  const router = useRouter();
  return (
    <div role="group" aria-label={t.language} className="flex gap-1 rounded-2xl bg-card p-1">
      {[["en-US", "English"], ["es-ES", "Español"], ["system", t.system]].map(([value, label]) => (
        <button
          key={value}
          aria-pressed={choice === value}
          onClick={() => {
            document.cookie = `locale=${value}; path=/; max-age=31536000; samesite=lax`;
            router.refresh();
          }}
          className="h-11 flex-1 rounded-xl font-semibold aria-pressed:bg-accent aria-pressed:text-on-accent"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
