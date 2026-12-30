import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./server";

export const getSession = async () => auth.api.getSession({ headers: await headers() });

export async function requireSession() {
  return (await getSession()) ?? redirect("/");
}
