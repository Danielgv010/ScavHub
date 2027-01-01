"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { trip, tripMember } from "@/db/schema";
import { hasAccess } from "@/features/auth/access";
import { getAccess, requireSession } from "@/features/auth/session";
import { getTrip } from "./queries";
import { can, ROLES, type Permission, type Role } from "./roles";

const field = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

function details(form: FormData) {
  const name = field(form, "name").slice(0, 80);
  if (!name) throw new Error("A name is required");
  return { name, description: field(form, "description").slice(0, 500) };
}

async function authorize(tripId: string, permission: Permission) {
  const { user } = await requireSession();
  const found = await getTrip(tripId, user.id);
  if (!found || !can(found.access, permission)) throw new Error("Not allowed");
  return { trip: found, user };
}

export async function createTrip(form: FormData) {
  const { user } = await requireSession();
  const id = crypto.randomUUID();
  await db.insert(trip).values({ id, createdBy: user.id, ...details(form) });
  redirect(`/trips/${id}`);
}

export async function updateTrip(id: string, form: FormData) {
  await authorize(id, "edit");
  await db.update(trip).set({ ...details(form), updatedAt: new Date() }).where(eq(trip.id, id));
  revalidatePath(`/trips/${id}`);
}

export async function deleteTrip(id: string) {
  await authorize(id, "delete");
  await db.delete(trip).where(eq(trip.id, id));
  redirect("/home");
}

export async function setMember(tripId: string, form: FormData) {
  const { trip: found } = await authorize(tripId, "manage");
  const userId = field(form, "userId");
  const role = field(form, "role") as Role;
  if (!userId || userId === found.createdBy || !ROLES.includes(role)) throw new Error("Invalid member");
  const access = await getAccess(userId);
  if (!access || !hasAccess(access)) throw new Error("Invalid member");
  await db.insert(tripMember).values({ tripId, userId, role })
    .onConflictDoUpdate({ target: [tripMember.tripId, tripMember.userId], set: { role } });
  revalidatePath(`/trips/${tripId}`);
}

export async function removeMember(tripId: string, userId: string) {
  const { user } = await authorize(tripId, "manage");
  await db.delete(tripMember).where(and(eq(tripMember.tripId, tripId), eq(tripMember.userId, userId)));
  // Organizers who remove themselves can no longer see the trip.
  if (userId === user.id) redirect("/home");
  revalidatePath(`/trips/${tripId}`);
}
