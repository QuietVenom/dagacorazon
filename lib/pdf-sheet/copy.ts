import type { LocalizedText } from "@/lib/i18n-core";

/** The words the PDF's content needs that no card or glossary gives. */
export const pdfSheetCopy = {
  experience: { en: "Experience", es: "Experiencia", pt: "Experiência" },
  inventory: { en: "Inventory", es: "Inventario", pt: "Inventário" },
} satisfies Record<string, LocalizedText>;
