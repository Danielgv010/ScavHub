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
    <div key={String(mounted)} className="seg">
      {(["light", "dark", "system"] as const).map((t) => (
        <button
          key={t}
          aria-pressed={mounted && theme === t}
          onClick={() => setTheme(t)}
          className="seg-item h-9"
        >
          {text[t]}
        </button>
      ))}
    </div>
  );
}
