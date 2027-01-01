import { ToastProvider } from "@/components/toast";
import { getI18n } from "@/features/i18n/server";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { isAdmin, requireSession } from "@/features/auth/session";

// New sections get a link here.
const nav = [{ href: "/home", key: "home" }] as const;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireSession();
  const { t } = await getI18n();
  const links = (await isAdmin(user.id)) ? [...nav, { href: "/admin", key: "admin" } as const] : nav;
  return (
    <ToastProvider>
    <div className="mx-auto max-w-4xl px-6 pb-16">
      <header className="flex h-20 items-center gap-8 border-b border-line">
        <strong className="font-serif text-xl font-medium">ScavHub</strong>
        <nav className="flex flex-1 gap-4 text-sm text-accent">
          {links.map((n) => <Link key={n.href} href={n.href} className="underline-offset-4 hover:underline">{t[n.key]}</Link>)}
        </nav>
        <Link href="/profile" aria-label={t.profile} title={t.profile} className="control rounded-full p-0.5"><Avatar name={user.name} image={user.image} /></Link>
      </header>
      <main className="py-10">{children}</main>
    </div>
    </ToastProvider>
  );
}
