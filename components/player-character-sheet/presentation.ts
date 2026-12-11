import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";
import type { EquipmentEffect } from "@/lib/equipment-effects";
import type {
  PlayerEquipmentItem,
  PlayerEquipmentSlot,
  PlayerStatKey,
  ResolvedPlayerStat,
} from "@/lib/player-character";
import {
  copy,
  statCopy,
  traitCopy,
} from "@/components/player-character-sheet/copy";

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
        `${modifier.source.label}${modifier.source.featureId ? ` · ${modifier.source.featureId}` : ""} ${signed(modifier.value)}${modifier.expires ? ` (${modifier.expires})` : ""}`,
    )
    .join(", ")}.`;
}

export function statDelta(stat: ResolvedPlayerStat): string | null {
  const delta = stat.value - stat.base;
  return delta === 0 ? null : signed(delta);
}
