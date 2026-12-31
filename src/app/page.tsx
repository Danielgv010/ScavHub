import { redirect } from "next/navigation";
import { Scene } from "@/components/scene";
import { SignInButton } from "@/features/auth/sign-in-button";
import { getSession } from "@/features/auth/session";
import { getI18n } from "@/features/i18n/server";

export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSession()) redirect("/home");
  const { t } = await getI18n();
  const { error } = await searchParams;
  return (
    <main className="grid min-h-dvh grid-rows-[55dvh_1fr] bg-surface md:grid-cols-[3fr_2fr] md:grid-rows-1">
      <div className="relative">
        <Scene seed="welcome" className="absolute inset-0 size-full" />
      </div>
      <div className="flex flex-col items-center justify-center gap-8 p-8 text-center">
        <h1 className="text-5xl">ScavHub</h1>
        {error && <p role="alert" className="text-danger">{t.signInError}</p>}
        <SignInButton />
      </div>
    </main>
  );
}
