"use client";
import { useI18n } from "@/features/i18n/provider";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const { t: text } = useI18n();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="flex gap-1 rounded-2xl bg-card p-1">
      {(["light", "dark", "system"] as const).map((t) => (
        <button
          key={t}
          aria-pressed={mounted && theme === t}
          onClick={() => setTheme(t)}
          className="h-11 flex-1 rounded-xl font-semibold aria-pressed:bg-accent aria-pressed:text-on-accent"
        >
          {text[t]}
        </button>
      ))}
    </div>
  );
}
