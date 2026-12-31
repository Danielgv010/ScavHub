"use client";
import { useI18n } from "@/features/i18n/provider";
import { useState } from "react";
import { authClient } from "@/features/auth/client";

const small = "btn";

export function AccountActions() {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const leave = () => window.location.assign("/");

  async function signOut() {
    const { error } = await authClient.signOut();
    if (error) setError(t.signOutError);
    else leave();
  }
  async function remove() {
    const { error } = await authClient.deleteUser();
    if (error) setError(t.delError);
    else leave();
  }

  return (
    <div className="flex flex-col gap-3 border-t border-line py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      {confirming ? (
        <>
          <p className="w-full">{t.delWarn}</p>
          <button className={`${small} bg-danger text-bg`} onClick={remove}>{t.delYes}</button>
          <button className={`${small} control`} onClick={() => setConfirming(false)}>{t.keep}</button>
        </>
      ) : (
        <>
          <button className={`${small} control`} onClick={signOut}>{t.signOut}</button>
          <button className={`${small} border border-danger/40 text-danger hover:border-danger`} onClick={() => setConfirming(true)}>{t.del}</button>
        </>
      )}
      {error && <p role="alert" className="w-full text-danger">{error}</p>}
    </div>
  );
}
