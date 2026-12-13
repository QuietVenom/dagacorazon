import type { LocalizedText } from "@/lib/i18n-core";

/** Ranges and damage types as the glossary gives them, keyed by their English value. */
export const rangeCopy = {
  Melee: { en: "Melee", es: "Cuerpo a cuerpo", pt: "Corpo a corpo" },
  "Very Close": { en: "Very Close", es: "Muy cerca", pt: "Muito perto" },
  Close: { en: "Close", es: "Cerca", pt: "Perto" },
  Far: { en: "Far", es: "Lejos", pt: "Longe" },
  "Very Far": { en: "Very Far", es: "Muy lejos", pt: "Muito longe" },
} satisfies Record<string, LocalizedText>;

export const damageTypeCopy = {
  Physical: { en: "Physical", es: "Físico", pt: "Físico" },
  Magical: { en: "Magical", es: "Mágico", pt: "Mágico" },
  "Physical & Magical": { en: "Physical & Magical", es: "Físico y mágico", pt: "Físico e mágico" },
} satisfies Record<string, LocalizedText>;
