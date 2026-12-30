"use client";
import { authClient } from "./client";

export function SignInButton() {
  return (
    <button
      className="btn bg-accent text-on-accent"
      onClick={() =>
        authClient.signIn.social({ provider: "discord", callbackURL: "/home", errorCallbackURL: "/" })
      }
    >
      Continue with Discord
    </button>
  );
}
