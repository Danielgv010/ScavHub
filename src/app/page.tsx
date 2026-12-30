import { redirect } from "next/navigation";
import { SignInButton } from "@/features/auth/sign-in-button";
import { getSession } from "@/features/auth/session";

export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSession()) redirect("/home");
  const { error } = await searchParams;
  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl content-center gap-10 p-6 md:grid-cols-2 md:items-center">
      <div aria-hidden className="relative h-64 overflow-hidden rounded-t-full rounded-b-3xl bg-card md:h-[28rem]">
        <div className="absolute top-1/4 left-1/2 size-24 -translate-x-1/2 rounded-full bg-bg" />
        <div className="absolute inset-x-0 bottom-0 h-[45%] bg-accent" />
        <div className="absolute bottom-[30%] left-1/2 h-1.5 w-32 -translate-x-1/2 rounded bg-card" />
        <div className="absolute bottom-[20%] left-1/2 h-1.5 w-16 -translate-x-1/2 rounded bg-card" />
      </div>
      <div className="flex flex-col gap-6">
        <h1 className="text-4xl font-extrabold md:text-5xl">Holidays with friends, in one place</h1>
        {error && (
          <p role="alert" className="text-danger">
            Sign-in didn’t work. Check you’re in our Discord server and try again.
          </p>
        )}
        <SignInButton />
        <p className="text-center text-sm text-muted">For our crew only</p>
      </div>
    </main>
  );
}
