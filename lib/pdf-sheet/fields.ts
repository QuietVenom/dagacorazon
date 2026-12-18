import {
  TEMPLATE_PAGES,
  repeatedCardTag,
  type SheetKind,
} from "@/lib/pdf-sheet/template";
import { fieldText, type FittedText } from "@/lib/pdf-sheet/text";
import type {
  CompanionSheet,
  DetailsSheet,
  DomainCardEntry,
  DomainCardsSheet,
  FeaturesSheet,
  HeritageSheet,
  MainSheet,
  SheetDocument,
  SheetPage,
  WeaponLine,
} from "@/lib/pdf-sheet/types";

/** What is written in one field of the template. */
export type FieldValue =
  | { kind: "text"; name: string; value: string; size?: number }
  | { kind: "check"; name: string };

/** The fields of a filled template and the template pages it keeps. */
export interface FilledTemplate {
  values: FieldValue[];
  /** Indexes into the template's pages, in order. */
  keptPages: number[];
}

const text = (name: string, value: string): FieldValue[] =>
  value ? [{ kind: "text", name, value: fieldText(value) }] : [];

const fitted = (name: string, value: FittedText | undefined): FieldValue[] =>
  value?.text ? [{ kind: "text", name, value: value.text, size: value.size }] : [];

const checks = (names: readonly string[]): FieldValue[] =>
  names.map((name) => ({ kind: "check", name }));

const firstChecks = (prefix: string, count: number): FieldValue[] =>
  checks(Array.from({ length: count }, (_, index) => `${prefix}${index}`));

const weaponFields = (
  line: WeaponLine | null,
  field: (part: "name" | "trait" | "damage" | "feature") => string,
): FieldValue[] =>
  line
    ? [
        ...text(field("name"), line.name),
        ...text(field("trait"), line.traitAndRange),
        ...text(field("damage"), line.damage),
        ...fitted(field("feature"), line.feature),
      ]
    : [];

function mainFields(sheet: MainSheet): FieldValue[] {
  return [
    ...text("name", sheet.name),
    ...text("pronouns", sheet.pronouns),
    ...text("heritage", sheet.heritage),
    ...text("class", sheet.classAndSubclass),
    ...text("level", sheet.level),
    ...sheet.domains.flatMap((domain, index) => text(`domain_${index + 1}`, domain)),
    ...text("evasion", sheet.evasion),
    ...text("armor", sheet.armorScore),
    ...Object.entries(sheet.traits).flatMap(([trait, value]) => text(trait, value)),
    ...text("majorDamage", sheet.majorThreshold),
    ...text("severeDamage", sheet.severeThreshold),
    ...text("hp_max", sheet.hitPointMaximum),
    ...text("stress_max", sheet.stressMaximum),
    ...fitted("hope_feature", sheet.hopeFeature),
    ...sheet.experiences.flatMap((experience, index) => [
      ...text(`experience_name_${index}`, experience.name),
      ...text(`experience_bonus_${index}`, experience.bonus),
    ]),
    ...firstChecks("gold_handful_", sheet.gold.handfuls),
    ...firstChecks("gold_bag_", sheet.gold.bags),
    ...checks(sheet.gold.chest ? ["gold_chest"] : []),
    ...sheet.classFeatures.flatMap((feature, index) =>
      fitted(`classfeature_${index}`, feature),
    ),
    ...firstChecks("proficiency_", sheet.proficiency),
    ...checks(
      Array.from({ length: sheet.hands }, (_, index) => `active_hand_${index + 1}`),
    ),
    ...weaponFields(sheet.primaryWeapon, (part) => `primary_weapon_${part}`),
    ...weaponFields(sheet.secondaryWeapon, (part) => `secondary_weapon_${part}`),
    ...(sheet.armor
      ? [
          ...text("armor_name", sheet.armor.name),
          ...text("armor_thresholds", sheet.armor.baseThresholds),
          ...text("armor_score", sheet.armor.baseScore),
          ...fitted("armor_feature", sheet.armor.feature),
        ]
      : []),
    ...fitted("inventory", sheet.inventory),
    ...sheet.carriedWeapons.flatMap((weapon, index) => [
      ...weaponFields(weapon, (part) => `inventory_weapon_${part}_${index}`),
      ...checks([
        ...Array.from(
          { length: weapon.hands },
          (_, hand) => `inventory_${index + 1}_hand_${hand + 1}`,
        ),
        `inventory_${index + 1}_${weapon.slot}`,
      ]),
    ]),
  ];
}

const domainCardFields = (card: DomainCardEntry, tag: string): FieldValue[] => [
  ...text(`domain_card_name_${tag}`, card.name),
  ...text(`domain_card_domain_${tag}`, card.domain),
  ...text(`domain_card_type_${tag}`, card.type),
  ...text(`domain_card_recall_${tag}`, card.recallCost),
  ...fitted(`domain_card_feature_${tag}`, card.text),
  ...checks(card.inVault ? [`domain_card_archived_${tag}`] : []),
];

function heritageFields(sheet: HeritageSheet): FieldValue[] {
  return [
    ...text("ancestry_name", sheet.ancestryName),
    ...sheet.ancestryFeatures.flatMap((feature, index) =>
      fitted(`ancestry_feature_${index + 1}`, feature),
    ),
    ...text("community_name", sheet.communityName),
    ...fitted("community_feature", sheet.communityFeature),
    ...sheet.subclassCards.flatMap((card, index) => {
      const slot = index + 1;
      return [
        ...text(`subclass_name_${slot}`, card.name),
        ...text(`subclass_class_${slot}`, card.className),
        ...text(`subclass_trait_${slot}`, card.spellcastTrait),
        ...fitted(`subclass_feature_${slot}`, card.text),
        ...checks([`subclass_${card.tier}_${slot}`]),
      ];
    }),
    ...sheet.loadout.flatMap((card, index) =>
      domainCardFields(card, `loadout_${index}`),
    ),
  ];
}

function companionFields(sheet: CompanionSheet): FieldValue[] {
  return [
    ...text("companion_name", sheet.name),
    ...text("companion_type", sheet.type),
    ...text("companion_evasion", sheet.evasion),
    ...text("companion_stress_max", sheet.stressMaximum),
    ...sheet.experiences.flatMap((experience, index) => [
      ...text(`companion_experience_name_${index}`, experience.name),
      ...text(`companion_experience_bonus_${index}`, experience.bonus),
    ]),
    ...text("companion_attack", sheet.attack),
    ...text("companion_range", sheet.range),
    ...text("companion_damage_type", sheet.damageType),
    ...checks([`companion_die_${sheet.damageDie}`]),
    ...sheet.training.flatMap((training, index) => [
      ...text(`companion_training_name_${index}`, training.name),
      ...fitted(`companion_training_text_${index}`, training.text),
      ...firstChecks(`companion_training_${index}_`, training.marks),
    ]),
  ];
}

const domainCardsFields = (sheet: DomainCardsSheet, copy: number): FieldValue[] =>
  sheet.cards.flatMap((card, index) =>
    domainCardFields(card, `vault_${repeatedCardTag(index, copy)}`),
  );

const featuresFields = (sheet: FeaturesSheet, copy: number): FieldValue[] =>
  sheet.features.flatMap((feature, index) => {
    const tag = repeatedCardTag(index, copy);
    return [
      ...text(`feature_name_${tag}`, feature.name),
      ...text(`feature_type_${tag}`, feature.type),
      ...fitted(`feature_description_${tag}`, feature.text),
    ];
  });

function detailsFields(sheet: DetailsSheet): FieldValue[] {
  return [
    ...text("details_pronouns", sheet.pronouns),
    ...Object.entries(sheet.description).flatMap(([key, value]) =>
      fitted(`details_${key}`, value),
    ),
    ...fitted("notes", sheet.notes),
    ...(["background", "connection"] as const).flatMap((kind) =>
      (kind === "background" ? sheet.background : sheet.connections).flatMap(
        (entry, index) => [
          ...fitted(`${kind}_q_${index + 1}`, entry.question),
          ...fitted(`${kind}_a_${index + 1}`, entry.answer),
        ],
      ),
    ),
  ];
}

function pageFields(page: SheetPage, copy: number): FieldValue[] {
  switch (page.kind) {
    case "main":
      return mainFields(page);
    case "heritage":
      return heritageFields(page);
    case "companion":
      return companionFields(page);
    case "domainCards":
      return domainCardsFields(page, copy);
    case "features":
      return featuresFields(page, copy);
    case "details":
      return detailsFields(page);
    case "playGuide":
      return [];
    default: {
      const unknown: never = page;
      throw new Error(`Unknown sheet: ${JSON.stringify(unknown)}`);
    }
  }
}

/**
 * A laid-out character as the fields to write in the template and the
 * template pages to keep. The nth sheet of a kind takes that kind's nth copy.
 */
export function filledTemplate(document: SheetDocument): FilledTemplate {
  const seen = new Map<SheetKind, number>();
  const values: FieldValue[] = [];
  const keptPages: number[] = [];
  for (const page of document.pages) {
    const copy = (seen.get(page.kind) ?? 0) + 1;
    seen.set(page.kind, copy);
    const index = TEMPLATE_PAGES.findIndex(
      (candidate) => candidate.kind === page.kind && candidate.copy === copy,
    );
    if (index < 0) {
      throw new Error(`The template has no copy ${copy} of the ${page.kind} sheet.`);
    }
    keptPages.push(index);
    values.push(...pageFields(page, copy));
  }
  return { values, keptPages };
}
