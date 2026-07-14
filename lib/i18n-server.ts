import { cookies, headers } from "next/headers";
import {
  LANGUAGE_COOKIE_KEY,
  htmlLang,
  resolveLanguage,
  type Language,
} from "@/lib/i18n-core";

export async function getCurrentLanguage(): Promise<Language> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LANGUAGE_COOKIE_KEY)?.value;
  const headerStore = await headers();
  return resolveLanguage(value, headerStore.get("accept-language"));
}

export async function getCurrentHtmlLang() {
  return htmlLang(await getCurrentLanguage());
}
