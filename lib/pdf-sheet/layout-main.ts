import {
  deriveActiveCardDamageProficiencyModifiers,
  deriveCardWeaponDamageBonuses,
  resolveWeaponAttackWithCards,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { damageRoll } from "@/lib/damage-expression";
import {
  damageTypeCopy,
  domainCopy,
  rangeCopy,
  signed,
  traitCopy,
} from "@/lib/game-terms";
import { t, type Language, type LocalizedText } from "@/lib/i18n-core";
import {
  resolveWeaponDamageBonus,
  type PlayerCharacterSheet,
  type PlayerEquipmentItem,
  type PlayerTraitKey,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import { damageRollBonus } from "@/lib/roll-bonuses";
import { BOXES, SLOTS, type BoxKey } from "@/lib/pdf-sheet/template";
import { fitText, plainText, type TextMeasure } from "@/lib/pdf-sheet/text";
import type {
  CarriedWeaponLine,
  MainSheet,
  WeaponLine,
} from "@/lib/pdf-sheet/types";

/** What the sheets are laid out from: the character as the Sheet shows it. */
export interface LayoutContext {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  stats: ResolvedPlayerStats;
  language: Language;
  measure: TextMeasure;
}

const TRAITS = Object.keys(traitCopy) as PlayerTraitKey[];

/** A glossary term in the language, or the value itself when it has none. */
const term = (
  glossary: Record<string, LocalizedText>,
  value: string | undefined,
  language: Language,
): string =>
  value === undefined ? "" : value in glossary ? t(glossary[value], language) : value;

export const fit = (context: LayoutContext, box: BoxKey, text: string) =>
  fitText(text, BOXES[box], context.measure);

/** A stat's value, or nothing while the Sheet cannot resolve it. */
const shown = (
  stats: ResolvedPlayerStats,
  key: keyof ResolvedPlayerStats,
  format: (value: number) => string = String,
): string => (stats[key].available ? format(stats[key].value) : "");

/** The Proficiency a damage is rolled with: the stat and what cards add to damage only. */
function damageProficiency(context: LayoutContext): number {
  const { character, cards, stats } = context;
  return (
    stats.proficiency.value +
    deriveActiveCardDamageProficiencyModifiers(character, cards).reduce(
      (sum, entry) => sum + entry.value,
      0,
    )
  );
}

/** An equipped weapon as the Action module shows it: trait, range, and damage plate. */
function equippedWeaponLine(
  context: LayoutContext,
  weapon: PlayerEquipmentItem,
): WeaponLine {
  const { character, cards, stats } = context;
  const attack =
    weapon.trait !== undefined && stats[weapon.trait].available
      ? resolveWeaponAttackWithCards(character, cards, weapon)
      : undefined;
  const range = attack?.item.range ?? weapon.range;
  const bonus =
    damageRollBonus(stats, weapon.damageType).total +
    resolveWeaponDamageBonus(character, weapon, stats, range).bonus +
    deriveCardWeaponDamageBonuses(character, cards, weapon, range, stats).reduce(
      (sum, entry) => sum + entry.value,
      0,
    );
  const dice =
    weapon.damage && stats.proficiency.available
      ? damageRoll(damageProficiency(context), weapon.damage, bonus)
      : (weapon.damage ?? "");
  return weaponLine(context, weapon, range, dice, "weaponFeature");
}

function weaponLine(
  context: LayoutContext,
  weapon: PlayerEquipmentItem,
  range: string | undefined,
  dice: string,
  box: BoxKey,
): WeaponLine {
  const { language } = context;
  return {
    name: weapon.name,
    traitAndRange: [
      weapon.trait ? t(traitCopy[weapon.trait].label, language) : "",
      term(rangeCopy, range, language),
    ]
      .filter(Boolean)
      .join(" · "),
    damage: [dice, term(damageTypeCopy, weapon.damageType, language)]
      .filter(Boolean)
      .join(" "),
    feature: fit(context, box, featuresText(weapon)),
  };
}

/** An item's features as plain text, one per line. */
const featuresText = (item: PlayerEquipmentItem): string =>
  item.features.map(plainText).join("\n");

const isWeapon = (item: PlayerEquipmentItem): boolean =>
  item.damage !== undefined && item.category !== "Armor";

const handsOf = (item: PlayerEquipmentItem | undefined): 0 | 1 | 2 =>
  item?.burden === "Two-Handed" ? 2 : item?.burden === "One-Handed" ? 1 : 0;

/** A weapon the character carries without wielding it, with its own dice. */
function carriedWeaponLine(
  context: LayoutContext,
  weapon: PlayerEquipmentItem,
): CarriedWeaponLine {
  return {
    ...weaponLine(
      context,
      weapon,
      weapon.range,
      weapon.damage ?? "",
      "inventoryWeaponFeature",
    ),
    hands: handsOf(weapon),
    slot: weapon.category === "Secondary Weapon" ? "secondary" : "primary",
  };
}

/** The unequipped weapons that take the sheet's carried weapon slots. */
const carriedWeapons = (character: PlayerCharacterSheet): PlayerEquipmentItem[] =>
  character.equipment
    .filter((item) => !item.equippedSlot && isWeapon(item))
    .slice(0, SLOTS.inventoryWeapons);

/** The lines of the inventory box: everything carried with no slot of its own. */
export function inventoryLines(character: PlayerCharacterSheet): string[] {
  const withSlot = new Set(carriedWeapons(character).map((item) => item.id));
  return (character.inventory ?? [])
    .filter((entry) => !entry.equippedSlot && !withSlot.has(entry.id))
    .map((entry) =>
      entry.customObjectId && entry.description
        ? `${entry.name}: ${plainText(entry.description)}`
        : entry.name,
    );
}

export function mainSheet(
  context: LayoutContext,
  input: { hopeFeature: string; classFeatures: string[]; inventory: string },
): MainSheet {
  const { character, stats, language } = context;
  const equipped = (slot: PlayerEquipmentItem["equippedSlot"]) =>
    character.equipment.find((item) => item.equippedSlot === slot);
  const primary = equipped("primary");
  const secondary = equipped("secondary");
  const armor = equipped("armor");
  const carried = carriedWeapons(character);
  const domains = character.domains.map((domain) => t(domainCopy[domain], language));
  // One field: the class with its subclass, then each Multiclass by its
  // class alone. Every subclass card is named in full on the heritage sheet.
  const classAndSubclass = [
    [character.className, character.subclass].filter(Boolean).join(" · "),
    ...(character.multiclass ?? []).map((entry) => entry.className),
  ]
    .filter(Boolean)
    .join(" / ");
  return {
    kind: "main",
    name: character.name,
    pronouns: character.pronouns,
    heritage: [character.ancestry, character.community].filter(Boolean).join(" · "),
    classAndSubclass,
    level: shown(stats, "level"),
    // Two fields: a third domain (multiclass) shares the second.
    domains: [
      ...domains.slice(0, SLOTS.domains - 1),
      domains.slice(SLOTS.domains - 1).join(" / "),
    ].filter(Boolean),
    evasion: shown(stats, "evasion"),
    armorScore: shown(stats, "armorScore"),
    traits: Object.fromEntries(
      TRAITS.map((trait) => [trait, shown(stats, trait, signed)]),
    ) as Record<PlayerTraitKey, string>,
    majorThreshold: shown(stats, "majorThreshold"),
    severeThreshold: shown(stats, "severeThreshold"),
    hitPointMaximum: shown(stats, "maxHp"),
    stressMaximum: shown(stats, "maxStress"),
    hopeFeature: fit(context, "hopeFeature", input.hopeFeature),
    experiences: character.experiences
      .slice(0, SLOTS.experiences)
      .map((experience) => ({
        name: experience.name,
        bonus: signed(experience.modifier),
      })),
    gold: {
      handfuls: Math.min(character.gold?.handfuls ?? 0, SLOTS.goldHandfuls),
      bags: Math.min(character.gold?.bags ?? 0, SLOTS.goldBags),
      chest: (character.gold?.chests ?? 0) > 0,
    },
    proficiency: stats.proficiency.available
      ? Math.min(Math.max(stats.proficiency.value, 0), SLOTS.proficiency)
      : 0,
    hands: Math.min(handsOf(primary) + handsOf(secondary), 2) as 0 | 1 | 2,
    classFeatures: input.classFeatures.map((text) =>
      fit(context, "classFeature", text),
    ),
    primaryWeapon: primary ? equippedWeaponLine(context, primary) : null,
    secondaryWeapon: secondary ? equippedWeaponLine(context, secondary) : null,
    armor: armor
      ? {
          name: armor.name,
          baseThresholds: armor.baseThresholds ?? "",
          baseScore: armor.baseScore === undefined ? "" : String(armor.baseScore),
          feature: fit(context, "armorFeature", featuresText(armor)),
        }
      : null,
    inventory: fit(context, "inventory", input.inventory),
    carriedWeapons: carried.map((item) => carriedWeaponLine(context, item)),
  };
}
