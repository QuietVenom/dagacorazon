import type { Language } from "@/lib/i18n-core";
import { resourceLanguage, t } from "@/lib/i18n-core";
import { getCard } from "@/lib/card-catalog";
import type { EquipmentEffect } from "@/lib/equipment-effects";
import {
  resolveWeaponDamageBonus,
  type PlayerCharacterSheet,
  type PlayerEquipmentItem,
  type PlayerEquipmentSlot,
  type PlayerStatKey,
  type PlayerStatModifier,
  type ResolvedPlayerStat,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import {
  deriveCardWeaponDamageBonuses,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import {
  copy,
  statCopy,
  traitCopy,
} from "@/components/player-character-sheet/copy";

/**
 * What equipment and active cards add to one weapon's damage, each named:
 * Paired, Bonded, Body Basher, Cruel Precision.
 */
export function weaponDamageBonus(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  weapon: PlayerEquipmentItem;
  stats: ResolvedPlayerStats;
  range: string | undefined;
  language: Language;
}): { bonus: number; sources: { name: string; value: number }[] } {
  const { character, cards, weapon, stats, range, language } = input;
  const equipment = resolveWeaponDamageBonus(character, weapon, stats, range);
  const fromCards =
    cards.length > 0
      ? deriveCardWeaponDamageBonuses(character, cards, weapon, range, stats)
      : [];
  return {
    bonus:
      equipment.bonus + fromCards.reduce((sum, entry) => sum + entry.value, 0),
    sources: [
      ...equipment.sources,
      ...fromCards.map((entry) => ({
        name: sourceShortName({ ...entry.source, label: "" }, language),
        value: entry.value,
      })),
    ],
  };
}

/** The flat bonuses a stat received: its added, non-zero modifiers. */
export function appliedBonuses(stat: ResolvedPlayerStat) {
  return stat.applied.filter(
    (modifier) => modifier.operation === "add" && modifier.value !== 0,
  );
}

export function signed(value: number): string {
  return value >= 0 ? `+${value}` : String(value);
}

export function statLabel(stat: PlayerStatKey, language: Language): string {
  if (stat in traitCopy) {
    return t(traitCopy[stat as keyof typeof traitCopy].label, language);
  }
  return t(statCopy[stat] ?? { en: stat, es: stat, pt: stat }, language);
}

export function effectSummary(
  effect: EquipmentEffect,
  language: Language,
): string {
  if (effect.kind === "stat") {
    return `${statLabel(effect.stat, language)} ${signed(effect.value)}`;
  }
  if (effect.kind === "switch") return "";
  const action = effect.resource === "stress" ? copy.markStress : copy.spendHope;
  return `${t(action, language)} ${effect.amount}`;
}

export function equipmentSlot(
  item: PlayerEquipmentItem,
): PlayerEquipmentSlot | null {
  if (item.category === "Armor") return "armor";
  if (item.category === "Secondary Weapon") return "secondary";
  if (
    item.category === "Physical Weapon" ||
    item.category === "Magic Weapon" ||
    item.category === "Wheelchair"
  ) {
    return "primary";
  }
  return null;
}

export function damageRoll(
  proficiency: number,
  damage: string,
  bonus = 0,
): string {
  const base = /^\d+d/i.test(damage)
    ? damage.replace(/^\d+d/i, `${proficiency}d`)
    : /^d/i.test(damage)
      ? `${proficiency}${damage}`
      : damage;
  if (bonus === 0) return base;
  // One flat modifier: a bonus joins the weapon's own ("d10+3" and +10 read
  // "+13", not "+3+10").
  const flat = /^(.*?)([+-]\d+)$/.exec(base);
  const dice = flat ? flat[1] : base;
  const total = (flat ? Number(flat[2]) : 0) + bonus;
  return total === 0 ? dice : `${dice}${total > 0 ? "+" : ""}${total}`;
}

/** The localized name of what gives a modifier: the card and its feature. */
export function sourceName(
  source: PlayerStatModifier["source"],
  language: Language,
): string {
  if (source.definitionId) {
    const card = getCard(source.definitionId, resourceLanguage(language));
    if (card) {
      const feature = card.content.features.find(
        (item) => item.id === source.featureId,
      );
      return feature?.name
        ? `${card.content.name} · ${feature.name}`
        : card.content.name;
    }
  }
  return source.label;
}

/** The shortest name that identifies a source: its feature, else itself. */
export function sourceShortName(
  source: Pick<PlayerStatModifier["source"], "label" | "definitionId" | "featureId">,
  language: Language,
): string {
  if (source.definitionId) {
    const card = getCard(source.definitionId, resourceLanguage(language));
    const feature = card?.content.features.find(
      (item) => item.id === source.featureId,
    );
    if (feature?.name) return feature.name;
    if (card) return card.content.name;
  }
  return source.label;
}

export function modifierTitle(
  stat: ResolvedPlayerStat,
  language: Language,
): string {
  if (!stat.available) {
    return `${t(copy.unavailable, language)}: ${stat.unavailableReason ?? "missing-context"}.`;
  }
  const base = `${t(copy.baseValue, language)}: ${stat.base}`;
  if (stat.applied.length === 0) {
    return `${base}. ${t(copy.noModifiers, language)}.`;
  }
  return `${base}. ${stat.applied.length} ${t(copy.activeModifiers, language)}: ${stat.applied
    .map(
      (modifier) =>
        `${sourceName(modifier.source, language)} ${signed(modifier.value)}${modifier.expires ? ` (${modifier.expires})` : ""}`,
    )
    .join(", ")}.`;
}

export function statDelta(stat: ResolvedPlayerStat): string | null {
  const delta = stat.value - stat.base;
  return delta === 0 ? null : signed(delta);
}
