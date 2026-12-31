"use client";
import { createContext, useContext, useRef } from "react";

const Ctx = createContext<() => void>(() => {});
export const useCloseModal = () => useContext(Ctx);

export function Modal({ label, title, icon, danger, children }: { label: string; title: string; icon: React.ReactNode; danger?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" aria-label={label} title={label} onClick={() => ref.current?.showModal()}
        className={`grid size-10 place-items-center rounded-full border border-line hover:bg-card ${danger ? "text-danger" : "text-fg"}`}>{icon}</button>
      <dialog ref={ref} aria-label={title} onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-line bg-surface p-0 text-fg shadow-xl backdrop:bg-black/50">
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="heading">{title}</h2>
            <button type="button" aria-label="✕" onClick={close} className="size-9 rounded-full hover:bg-card">✕</button>
          </div>
          <Ctx.Provider value={close}>{children}</Ctx.Provider>
        </div>
      </dialog>
    </>
  );
}
