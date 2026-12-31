"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Check } from "./icons";

type Show = (message: string, error?: boolean) => void;
const Ctx = createContext<Show>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ message: string; error?: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback<Show>((message, error) => {
    clearTimeout(timer.current);
    setToast({ message, error });
    timer.current = setTimeout(() => setToast(null), 3500);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
        {toast && (
          <p className={`enter flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium shadow-lg ${toast.error ? "bg-danger text-bg" : "bg-fg text-bg"}`}>
            {!toast.error && <Check />}{toast.message}
          </p>
        )}
      </div>
    </Ctx.Provider>
  );
}
