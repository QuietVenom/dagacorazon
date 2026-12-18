/**
 * The room of the character sheet template (`public/pdf-sheet/complete.pdf`),
 * as data. `scripts/pdf-sheet/build_templates.py` draws the template;
 * `template.test.ts` reads the PDF and fails when a number here stops matching it.
 */

/** Where the browser fetches the template from. */
export const TEMPLATE_URL = "/pdf-sheet/complete.pdf";

const SHEET_KINDS = [
  "main",
  "heritage",
  "companion",
  "domainCards",
  "features",
  "details",
  "playGuide",
] as const;
export type SheetKind = (typeof SHEET_KINDS)[number];

/** The sheets the template draws more than once, and the cards of each copy. */
export const REPEATED_SHEETS = {
  domainCards: { copies: 8, rows: 5 },
  features: { copies: 6, rows: 3 },
} as const satisfies Partial<Record<SheetKind, { copies: number; rows: number }>>;
export type RepeatedSheetKind = keyof typeof REPEATED_SHEETS;

const isRepeated = (kind: SheetKind): kind is RepeatedSheetKind =>
  kind in REPEATED_SHEETS;

/** Cards on one copy of a repeated sheet: two columns of its rows. */
export const cardsPerSheet = (kind: RepeatedSheetKind): number =>
  REPEATED_SHEETS[kind].rows * 2;

/** One page of the template: its sheet and which copy of it (1 is the first). */
export interface TemplatePage {
  kind: SheetKind;
  copy: number;
}

/** The template's pages in the order the script draws them. */
export const TEMPLATE_PAGES: readonly TemplatePage[] = SHEET_KINDS.flatMap(
  (kind) =>
    Array.from(
      { length: isRepeated(kind) ? REPEATED_SHEETS[kind].copies : 1 },
      (_, index) => ({ kind, copy: index + 1 }),
    ),
);

/** The suffix the script gives the field names of a copy after the first. */
const copySuffix = (copy: number): string =>
  copy <= 1 ? "" : `_p${copy}`;

/** The field-name tag of a card on a repeated sheet: row, column, copy. */
export function repeatedCardTag(index: number, copy: number): string {
  const row = Math.floor(index / 2);
  const side = index % 2 === 0 ? "L" : "R";
  return `${row}_${side}${copySuffix(copy)}`;
}

/** How many of each thing the fixed sheets have room for. */
export const SLOTS = {
  hitPoints: 12,
  stress: 12,
  hope: 6,
  proficiency: 6,
  experiences: 5,
  classFeatures: 4,
  goldHandfuls: 9,
  goldBags: 9,
  inventoryWeapons: 2,
  domains: 2,
  ancestryFeatures: 2,
  subclassCards: 3,
  loadoutCards: 5,
  narrativeResponses: 3,
  companionExperiences: 5,
  companionStress: 6,
} as const;

/** The box of a multi-line field, in points. */
export interface FieldBox {
  width: number;
  height: number;
}

/** The boxes text is fitted to, by what they hold. */
export const BOXES = {
  hopeFeature: { field: "hope_feature", width: 258, height: 33 },
  classFeature: { field: "classfeature_0", width: 258, height: 36 },
  weaponFeature: { field: "primary_weapon_feature", width: 266, height: 27 },
  armorFeature: { field: "armor_feature", width: 266, height: 27 },
  inventory: { field: "inventory", width: 266, height: 80 },
  inventoryWeaponFeature: { field: "inventory_weapon_feature_0", width: 266, height: 24 },
  ancestryFeature: { field: "ancestry_feature_1", width: 260, height: 40 },
  communityFeature: { field: "community_feature", width: 260, height: 67 },
  subclassFeature: { field: "subclass_feature_1", width: 260, height: 61 },
  domainCard: { field: "domain_card_feature_vault_0_L", width: 265, height: 81 },
  feature: { field: "feature_description_0_L", width: 265, height: 165 },
  detail: { field: "details_clothes", width: 259, height: 39 },
  notes: { field: "notes", width: 259, height: 312 },
  question: { field: "background_q_1", width: 259, height: 25 },
  answer: { field: "background_a_1", width: 259, height: 50 },
  companionTraining: { field: "companion_training_text_0", width: 220, height: 61 },
} as const satisfies Record<string, FieldBox & { field: string }>;
export type BoxKey = keyof typeof BOXES;

/**
 * The sizes a multi-line field's text is tried at, largest first, and what
 * the PDF library leaves between a field's edge and its text.
 */
export const TEXT_FIT = {
  sizes: [7, 6.5, 6, 5.5, 5],
  inset: 1.6,
  /** A one-line field: the room its border and padding take, and its smallest size. */
  lineInset: 2.5,
  smallestLineSize: 4,
} as const;
