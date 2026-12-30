"use server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { placeMark } from "@/db/schema";
import { requireSession } from "@/features/auth/session";
import { STATUSES, type Status } from "./status";

export async function setMark(code: string, status: Status | null) {
  const { user } = await requireSession();
  if (typeof code !== "string" || code.length > 100) throw new Error("Invalid place");
  if (status === null) {
    await db.delete(placeMark).where(and(eq(placeMark.userId, user.id), eq(placeMark.code, code)));
    return;
  }
  if (!STATUSES.includes(status)) throw new Error("Invalid status");
  await db.insert(placeMark).values({ userId: user.id, code, status })
    .onConflictDoUpdate({ target: [placeMark.userId, placeMark.code], set: { status } });
}
