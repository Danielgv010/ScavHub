"use client";
import { useI18n } from "@/features/i18n/provider";
import { authClient } from "./client";

export function SignInButton() {
  const { t } = useI18n();
  return (
    <button
      className="btn bg-accent text-on-accent"
      onClick={() =>
        authClient.signIn.social({ provider: "discord", callbackURL: "/home", errorCallbackURL: "/" })
      }
    >
      {t.signIn}
    </button>
  );
}
