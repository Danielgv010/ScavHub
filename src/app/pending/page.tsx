import Link from "next/link";
import { redirect } from "next/navigation";
import { hasAccess } from "@/features/auth/access";
import { getAccess, getSession } from "@/features/auth/session";
import { getI18n } from "@/features/i18n/server";
import { AccountActions } from "@/features/profile/account-actions";

// Outside the (app) group, because that one only lets approved users in.
export default async function Pending() {
  const session = (await getSession()) ?? redirect("/");
  const access = await getAccess(session.user.id);
  if (!access || hasAccess(access)) redirect("/home");
  const { t } = await getI18n();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl">ScavHub</h1>
      <div className="section flex w-full flex-col items-center gap-4">
        <p role="status">{access.approval === "rejected" ? t.declined : t.notMember}</p>
        <Link href="/home" className="btn control">{t.checkAgain}</Link>
        <div className="w-full"><AccountActions /></div>
      </div>
    </main>
  );
}
