import { and, desc, eq, isNotNull, or } from "drizzle-orm";
import { db } from "@/db";
import { trip, tripMember, user } from "@/db/schema";
import { hasAccess } from "@/features/auth/access";
import type { Access, Role } from "./roles";

const mine = (userId: string) => and(eq(tripMember.tripId, trip.id), eq(tripMember.userId, userId));
const visible = (userId: string) => or(eq(trip.createdBy, userId), isNotNull(tripMember.userId));

export function listTrips(userId: string) {
  return db.select({ id: trip.id, name: trip.name, description: trip.description, duration: trip.duration, lockedStart: trip.lockedStart })
    .from(trip).leftJoin(tripMember, mine(userId)).where(visible(userId)).orderBy(desc(trip.createdAt));
}

/** Returns null when the trip doesn't exist or the user isn't part of it. */
export async function getTrip(id: string, userId: string) {
  const [row] = await db.select({ trip, role: tripMember.role })
    .from(trip).leftJoin(tripMember, mine(userId)).where(and(eq(trip.id, id), visible(userId)));
  if (!row) return null;
  const access: Access = row.trip.createdBy === userId ? "creator" : (row.role as Role);
  return { ...row.trip, access };
}

/** Splits all users into the trip's people and those who can still be added. */
export async function getPeople(tripId: string, creatorId: string) {
  const rows = await db.select({ id: user.id, name: user.name, image: user.image, role: tripMember.role,
      isAdmin: user.isAdmin, guildMember: user.guildMember, approval: user.approval })
    .from(user).leftJoin(tripMember, and(eq(tripMember.userId, user.id), eq(tripMember.tripId, tripId)))
    .orderBy(user.name);
  const inTrip = (p: (typeof rows)[number]) => p.id === creatorId || p.role !== null;
  return { people: rows.filter(inTrip), others: rows.filter((p) => !inTrip(p) && hasAccess(p)) };
}
