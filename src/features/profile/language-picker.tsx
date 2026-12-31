"use client";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { useI18n } from "@/features/i18n/provider";

export function LanguagePicker() {
  const { t, choice } = useI18n();
  const router = useRouter();
  const [shown, setShown] = useOptimistic(choice);
  return (
    <div role="group" aria-label={t.language} className="seg">
      {[["en-US", "English"], ["es-ES", "Español"], ["system", t.system]].map(([value, label]) => (
        <button
          key={value}
          aria-pressed={shown === value}
          onClick={() => {
            document.cookie = `locale=${value}; path=/; max-age=31536000; samesite=lax`;
            startTransition(() => {
              setShown(value);
              router.refresh();
            });
          }}
          className="seg-item h-9"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
