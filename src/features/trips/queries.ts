import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { trip } from "@/db/schema";

export function listTrips(userId: string) {
  return db.select().from(trip).where(eq(trip.createdBy, userId)).orderBy(desc(trip.createdAt));
}

/** Returns null when the trip doesn't exist or belongs to someone else. */
export async function getTrip(id: string, userId: string) {
  const [row] = await db.select().from(trip).where(and(eq(trip.id, id), eq(trip.createdBy, userId)));
  return row ?? null;
}
