"use server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { user } from "@/db/schema";
import { requireAdmin } from "@/features/auth/session";

// Admins can't change their own account, so there is always one left.
async function change(userId: string, values: Partial<typeof user.$inferInsert>) {
  const session = await requireAdmin();
  if (userId === session.user.id) throw new Error("Not allowed");
  await db.update(user).set(values).where(eq(user.id, userId));
  revalidatePath("/admin");
}

export async function setApproval(userId: string, approved: boolean) {
  await change(userId, { approval: approved === true ? "approved" : "rejected" });
}

export async function setAdmin(userId: string, admin: boolean) {
  await change(userId, { isAdmin: admin === true });
}
