import { Avatar } from "@/components/avatar";
import { AccountActions } from "@/features/account/account-actions";
import { ThemePicker } from "@/features/account/theme-picker";
import { requireSession } from "@/features/auth/session";

export default async function Account() {
  const { user } = await requireSession();
  const since = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(user.createdAt);
  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold">Account</h1>
      <div className="grid gap-8 md:grid-cols-2 md:items-start">
        <section className="rounded-3xl bg-card">
          <div className="flex items-center gap-4 p-6">
            <Avatar name={user.name} image={user.image} size={64} />
            <div>
              <p className="text-xl font-bold">{user.name}</p>
              <p className="text-sm text-muted">@{user.username} on Discord</p>
            </div>
          </div>
          <p className="flex justify-between border-t-2 border-dashed border-accent/30 p-6">
            <span className="text-muted">Member since</span><span>{since}</span>
          </p>
        </section>
        <div className="flex flex-col gap-6">
          <section>
            <h2 className="mb-2 font-bold">Theme</h2>
            <ThemePicker />
          </section>
          <AccountActions />
        </div>
      </div>
    </>
  );
}
