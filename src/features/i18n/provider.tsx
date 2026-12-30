"use client";
import { createContext, useContext } from "react";
import type { Dictionary, Locale } from "./dictionaries";

const Ctx = createContext<{ t: Dictionary; locale: Locale; choice: string } | null>(null);
export const I18nProvider = ({ children, ...value }: { children: React.ReactNode; t: Dictionary; locale: Locale; choice: string }) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);
export const useI18n = () => useContext(Ctx)!;
