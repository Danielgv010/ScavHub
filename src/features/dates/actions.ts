"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { availability, dateVote, trip } from "@/db/schema";
import { requireSession } from "@/features/auth/session";
import { getTrip } from "@/features/trips/queries";
import { can, type Permission } from "@/features/trips/roles";
import { today } from "./logic";

const isDay = (d: unknown): d is string =>
  typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);

async function authorize(tripId: string, permission: Permission) {
  const { user } = await requireSession();
  const found = await getTrip(tripId, user.id);
  if (!found || !can(found.access, permission)) throw new Error("Not allowed");
  return { found, userId: user.id };
}
const refresh = (id: string) => revalidatePath(`/trips/${id}`);

export async function saveDays(tripId: string, days: string[]) {
  const { found, userId } = await authorize(tripId, "participate");
  if (found.lockedStart || !Array.isArray(days) || days.length > 730) throw new Error("Not allowed");
  const valid = [...new Set(days.filter((d) => isDay(d) && d >= today()))];
  await db.transaction(async (tx) => {
    await tx.delete(availability).where(and(eq(availability.tripId, tripId), eq(availability.userId, userId)));
    if (valid.length) await tx.insert(availability).values(valid.map((day) => ({ tripId, userId, day })));
  });
  refresh(tripId);
}

export async function setDuration(tripId: string, form: FormData) {
  const { found } = await authorize(tripId, "plan");
  const duration = Number(form.get("duration"));
  if (!Number.isInteger(duration) || duration < 1 || duration > 60) throw new Error("Invalid length");
  if (duration === found.duration) return;
  // Votes and the lock belong to periods of the old length.
  await db.delete(dateVote).where(eq(dateVote.tripId, tripId));
  await db.update(trip).set({ duration, lockedStart: null }).where(eq(trip.id, tripId));
  refresh(tripId);
}

export async function vote(tripId: string, start: string, value: number) {
  const { found, userId } = await authorize(tripId, "participate");
  if (found.lockedStart || !isDay(start) || ![1, 0, -1].includes(value)) throw new Error("Not allowed");
  if (value === 0) {
    await db.delete(dateVote).where(and(eq(dateVote.tripId, tripId), eq(dateVote.userId, userId), eq(dateVote.start, start)));
  } else {
    await db.insert(dateVote).values({ tripId, userId, start, value })
      .onConflictDoUpdate({ target: [dateVote.tripId, dateVote.userId, dateVote.start], set: { value } });
  }
  refresh(tripId);
}

export async function lockDates(tripId: string, start: string | null) {
  await authorize(tripId, "plan");
  if (start !== null && !isDay(start)) throw new Error("Invalid date");
  await db.update(trip).set({ lockedStart: start }).where(eq(trip.id, tripId));
  refresh(tripId);
}
