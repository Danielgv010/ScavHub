import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { user as users } from "@/db/schema";
import { auth } from "./server";

export const getSession = async () => auth.api.getSession({ headers: await headers() });

export async function requireSession() {
  return (await getSession()) ?? redirect("/");
}

// Read from the database every time, so admin decisions apply at once.
export async function getAccess(userId: string) {
  const [row] = await db
    .select({ isAdmin: users.isAdmin, guildMember: users.guildMember, approval: users.approval })
    .from(users).where(eq(users.id, userId));
  return row;
}

export async function isAdmin(userId: string) {
  return (await getAccess(userId))?.isAdmin ?? false;
}

/** Use in admin pages and server actions. Everyone else gets a 404. */
export async function requireAdmin() {
  const session = await requireSession();
  if (!(await isAdmin(session.user.id))) notFound();
  return session;
}
