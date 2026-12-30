"use client";
import { useState } from "react";
import { authClient } from "@/features/auth/client";

export function AccountActions() {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const leave = () => window.location.assign("/");

  async function signOut() {
    const { error } = await authClient.signOut();
    if (error) setError("Couldn’t sign out. Try again.");
    else leave();
  }
  async function remove() {
    const { error } = await authClient.deleteUser();
    if (error) setError("Couldn’t delete. Sign out, sign in again, then retry.");
    else leave();
  }

  return (
    <div className="flex flex-col gap-3">
      <button className="btn border border-accent text-accent" onClick={signOut}>Sign out</button>
      {confirming ? (
        <>
          <p className="text-center">This permanently deletes your account.</p>
          <button className="btn bg-danger text-bg" onClick={remove}>Yes, delete it</button>
          <button className="btn" onClick={() => setConfirming(false)}>Keep my account</button>
        </>
      ) : (
        <button className="btn text-danger" onClick={() => setConfirming(true)}>Delete account</button>
      )}
      {error && <p role="alert" className="text-center text-danger">{error}</p>}
    </div>
  );
}
