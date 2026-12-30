"use server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { trip } from "@/db/schema";
import { requireSession } from "@/features/auth/session";

function details(form: FormData) {
  const field = (key: string) => String(form.get(key) ?? "").trim();
  const name = field("name").slice(0, 80);
  if (!name) throw new Error("A name is required");
  return { name, description: field("description").slice(0, 500) };
}

// Every change is limited to trips created by the signed-in user.
const own = (id: string, userId: string) => and(eq(trip.id, id), eq(trip.createdBy, userId));

export async function createTrip(form: FormData) {
  const { user } = await requireSession();
  const id = crypto.randomUUID();
  await db.insert(trip).values({ id, createdBy: user.id, ...details(form) });
  redirect(`/trips/${id}`);
}

export async function updateTrip(id: string, form: FormData) {
  const { user } = await requireSession();
  await db.update(trip).set({ ...details(form), updatedAt: new Date() }).where(own(id, user.id));
  revalidatePath(`/trips/${id}`);
}

export async function deleteTrip(id: string) {
  const { user } = await requireSession();
  await db.delete(trip).where(own(id, user.id));
  redirect("/home");
}
