import { cookies, headers } from "next/headers";
import { dictionaries, type Locale } from "./dictionaries";

export async function getI18n() {
  const choice = (await cookies()).get("locale")?.value ?? "system";
  const browser = (await headers()).get("accept-language")?.toLowerCase() ?? "";
  const locale: Locale =
    choice === "en-US" || choice === "es-ES" ? choice : browser.startsWith("es") ? "es-ES" : "en-US";
  return { choice, locale, t: dictionaries[locale] };
}
