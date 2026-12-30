import { requireSession } from "@/features/auth/session";

export default async function Home() {
  const { user } = await requireSession();
  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold">Hi, {user.name}</h1>
      <div className="rounded-3xl border-2 border-dashed border-accent/40 px-6 py-12 text-center">
        <p className="text-lg font-bold">No trips yet</p>
        <p className="text-muted">Your group’s holidays will show up here.</p>
      </div>
    </>
  );
}
