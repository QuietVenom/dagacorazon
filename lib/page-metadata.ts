import type { Metadata } from "next";
import { t, type LocalizedText } from "@/lib/i18n-core";
import { getCurrentLanguage } from "@/lib/i18n-server";

const SITE_NAME = "Dagacorazón";

/**
 * The metadata of a page a search engine may index: its own title and
 * description, and its address as the canonical one, so the same page
 * reached with a tracking parameter (`/?ref=…`) is not a second page.
 * The path is joined to the root layout's `metadataBase`.
 */
export async function pageMetadata(page: {
  path: string;
  /** Without the site's name; omitted on the home page, which keeps the site's title. */
  title?: LocalizedText;
  description?: LocalizedText;
}): Promise<Metadata> {
  const language = await getCurrentLanguage();
  return {
    ...(page.title ? { title: `${t(page.title, language)} — ${SITE_NAME}` } : {}),
    ...(page.description ? { description: t(page.description, language) } : {}),
    alternates: { canonical: page.path },
  };
}

/** A page that belongs to one browser (a character, its builder): never indexed. */
export const PRIVATE_PAGE: Pick<Metadata, "robots"> = {
  robots: { index: false, follow: false },
};
