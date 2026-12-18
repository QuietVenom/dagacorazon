import type { PlayerConditionKey } from "@/lib/player-conditions";
import { dualityRollBonus } from "@/lib/roll-bonuses";
import {
  equipmentEffectIsOn,
  rangeIsWithin,
  type EquipmentEffect,
  type EquipmentStatEffect,
} from "@/lib/equipment-effects";
import {
  PLAYER_STAT_KEYS,
  type PlayerStatKey,
} from "@/lib/player-stat";

export { PLAYER_STAT_KEYS, type PlayerStatKey } from "@/lib/player-stat";

export const PLAYER_DOMAIN_KEYS = [
  "Arcana",
  "Blade",
  "Bone",
  "Codex",
  "Grace",
  "Midnight",
  "Sage",
  "Splendor",
  "Valor",
] as const;

export type PlayerDomain = (typeof PLAYER_DOMAIN_KEYS)[number];
export type PlayerTier = 1 | 2 | 3 | 4;
export type PlayerEquipmentSlot = "primary" | "secondary" | "armor";
export type PlayerTraitKey = Extract<
  PlayerStatKey,
  "agility" | "strength" | "finesse" | "instinct" | "presence" | "knowledge"
>;

export type PlayerModifierSourceType =
  | "class"
  | "level"
  | "ancestry"
  | "community"
  | "transformation"
  | "subclass"
  | "equipment"
  | "domain-card"
  | "feature"
  | "condition"
  | "temporary"
  | "companion";

export interface PlayerStatModifier {
  id: string;
  stat: PlayerStatKey;
  operation: "add" | "set";
  value: number;
  active: boolean;
  priority?: number;
  expires?: string;
  source: {
    id: string;
    type: PlayerModifierSourceType;
    label: string;
    definitionId?: string;
    featureId?: string;
    mechanicId?: string;
  };
}

export type PlayerBaseStats = Record<PlayerStatKey, number>;

/**
 * What a base value is made of, for the breakdown: the class or starting
 * value, each level that raised it, and the scars that lowered it.
 */
export interface PlayerBaseStatPart {
  kind: "start" | "class" | "creation" | "level" | "scars";
  value: number;
  /** The level that gave a "level" part. */
  level?: number;
}

export type PlayerBaseStatParts = Partial<
  Record<PlayerStatKey, PlayerBaseStatPart[]>
>;

export interface AppliedPlayerStatModifier extends PlayerStatModifier {
  before: number;
  after: number;
}

export interface ResolvedPlayerStat {
  key: PlayerStatKey;
  base: number;
  value: number;
  applied: AppliedPlayerStatModifier[];
  available: boolean;
  unavailableReason?: string;
}

export type ResolvedPlayerStats = Record<PlayerStatKey, ResolvedPlayerStat>;

export interface PlayerEquipmentItem {
  id: string;
  name: string;
  /** Canonical Equipment tier when reference data provides it. */
  tier?: number;
  category: "Physical Weapon" | "Magic Weapon" | "Secondary Weapon" | "Armor" | "Wheelchair" | "Consumable" | "Loot" | "Other";
  equippedSlot: PlayerEquipmentSlot | null;
  trait?: PlayerTraitKey;
  range?: "Melee" | "Very Close" | "Close" | "Far" | "Very Far";
  damage?: string;
  damageType?: "Physical" | "Magical" | "Physical & Magical";
  burden?: "One-Handed" | "Two-Handed";
  baseThresholds?: string;
  baseScore?: number;
  features: string[];
  description?: string;
  effects: EquipmentEffect[];
  /** IDs of this item's declared switches that the player has on. */
  switchesOn?: string[];
}

export interface PlayerInventoryEntry {
  id: string;
  name: string;
  category: string;
  description?: string;
  features: string[];
  equipmentInstanceId?: string;
  equippedSlot?: PlayerEquipmentSlot | null;
  /** A custom object of the record: its ID, used to remove it. */
  customObjectId?: string;
}

export interface PlayerExperience {
  id: string;
  name: string;
  modifier: number;
}

export interface PlayerSpellcastSource {
  instanceId: string;
  definitionId: string;
  /** Localized Foundation identity for contextual roll selection. */
  label?: string;
  trait: PlayerTraitKey;
  /** Null only while the source Trait itself remains unassigned. */
  value: number | null;
}

export interface PlayerCharacterSheet {
  id: string;
  name: string;
  pronouns: string;
  ancestry: string;
  /** Ancestry of the Shapeshifter form currently assumed, if any. */
  assumedAncestry?: string;
  community: string;
  className: string;
  subclass: string;
  /** Names of each completed Multiclass: its Class and its Foundation. */
  multiclass?: { className: string; subclass: string }[];
  domains: PlayerDomain[];
  /** All Foundation-derived sources available to each Spellcast Roll. */
  spellcastTraits: PlayerTraitKey[];
  /** Derived convenience only when exactly one Spellcast source exists. */
  spellcastTrait?: PlayerTraitKey;
  /** Canonical Foundation provenance available to the next Spellcast Roll. */
  spellcastSources?: PlayerSpellcastSource[];
  /** Transient recommendation only when one source has the unique highest value. */
  recommendedSpellcastSourceId?: string;
  baseStats: PlayerBaseStats;
  /** The parts of each base value that has more than one source. */
  baseStatParts?: PlayerBaseStatParts;
  unavailableStats: Partial<Record<PlayerStatKey, string>>;
  modifiers: PlayerStatModifier[];
  /** Hope slots crossed out by scars; absent means none. */
  scars?: number;
  marked: {
    hp: number;
    stress: number;
    hope: number;
    armorSlots: number;
  };
  /** The character's own conditions; absent means none. */
  conditions?: PlayerConditionKey[];
  equipment: PlayerEquipmentItem[];
  inventory?: PlayerInventoryEntry[];
  gold?: { handfuls: number; bags: number; chests: number };
  startingSupplyIds?: string[];
  experiences: PlayerExperience[];
  features: {
    id: string;
    name: string;
    source: string;
    description: string;
    /** The card instance and the feature of it this entry is projected from. */
    card?: { instanceId: string; featureId: string };
  }[];
  notes: string;
  /** Read-only, inert player-authored narrative. Never parsed into mechanics. */
  narrative?: PlayerNarrative;
}

export interface PlayerNarrativeResponse {
  kind: "background" | "connection";
  /** Localized official question, or the player's own replacement. */
  question: string;
  customQuestion: boolean;
  answer: string;
  /** Localized name of the Class whose prompt was answered. */
  sourceClassName: string;
  /** False when the answer belongs to a previously selected Class. */
  currentClass: boolean;
}

export interface PlayerNarrative {
  /** Non-empty guided Description prompts, in display order. */
  descriptionDetails: {
    key: "clothes" | "eyes" | "body" | "color" | "attitude";
    text: string;
  }[];
  background: string;
  connections: string[];
  responses: PlayerNarrativeResponse[];
}

export interface ResolvedWeaponAttack {
  item: PlayerEquipmentItem;
  trait: PlayerTraitKey;
  attackBonus: number;
  traitValue: number;
  attackRollBonus: number;
  spellcastRollBonus: number;
  scopedBonus: number;
}

/** Flat damage bonuses that equipment gives one equipped weapon. */
export interface ResolvedWeaponDamageBonus {
  /** Always added to this weapon's damage. */
  bonus: number;
  /** The equipment that adds to `bonus`, for the breakdown. */
  sources: Array<{ name: string; value: number }>;
}

/** Daggerheart SRD: Tier 1 is level 1; Tiers 2–4 begin at levels 2, 5, and 8. */
/**
 * Whether a damage type includes physical damage, in any spelling the
 * catalogs use ("phy", "Physical", "Physical & Magical").
 */
export function isPhysicalDamageType(type: string): boolean {
  return /phy/i.test(type);
}

export function characterTier(level: number): PlayerTier {
  if (level >= 8) return 4;
  if (level >= 5) return 3;
  if (level >= 2) return 2;
  return 1;
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new TypeError(`${label} must be a finite number.`);
  }
}

function parseThresholds(value: string | undefined): [number, number] | null {
  if (!value) return null;
  const values = value.split("/").map((part) => Number(part.trim()));
  return values.length === 2 && values.every(Number.isFinite)
    ? [values[0], values[1]]
    : null;
}

function equippedArmor(character: PlayerCharacterSheet): PlayerEquipmentItem | undefined {
  return character.equipment.find((item) => item.equippedSlot === "armor");
}

/** Armor base values belong to the equipped armor, not to permanent modifiers. */
export function derivePlayerBaseStats(character: PlayerCharacterSheet): PlayerBaseStats {
  const base = { ...character.baseStats };
  const armor = equippedArmor(character);
  const thresholds = parseThresholds(armor?.baseThresholds);

  if (armor) {
    const score = armor.baseScore ?? 0;
    base.armorScore = score;
    base.armorSlots = score;
  } else {
    // Unarmored: the projection already gives the thresholds for it.
    base.armorScore = 0;
    base.armorSlots = 0;
  }

  if (thresholds) {
    base.majorThreshold = thresholds[0] + base.level;
    base.severeThreshold = thresholds[1] + base.level;
  }

  return base;
}

function equipmentEffectModifier(
  item: PlayerEquipmentItem,
  effect: EquipmentStatEffect,
  stat: PlayerStatKey = effect.stat,
): PlayerStatModifier {
  return {
    id: `${item.id}:${effect.id}:${stat}`,
    stat,
    operation: effect.operation,
    value: effect.value,
    active: item.equippedSlot !== null,
    priority: 50,
    source: { id: item.id, type: "equipment", label: item.name },
  };
}

/** Only character-scoped effects enter the general stat resolver. */
export function deriveEquipmentModifiers(
  equipment: readonly PlayerEquipmentItem[],
): PlayerStatModifier[] {
  return equipment.flatMap((item) => {
    if (item.equippedSlot === null) return [];
    return item.effects.flatMap((effect) => {
      if (effect.kind !== "stat" || effect.scope !== "character") return [];
      if (!equipmentEffectIsOn(item, effect)) return [];
      const modifiers = [equipmentEffectModifier(item, effect)];
      if (effect.stat === "armorScore") {
        modifiers.push(equipmentEffectModifier(item, effect, "armorSlots"));
      }
      return modifiers;
    });
  });
}

/** SRD maximum for Hit Point slots, Stress slots, Armor Score, and Armor Slots. */
export const PLAYER_CAPACITY_MAXIMUM = 12;

export function resolvePlayerStat(
  key: PlayerStatKey,
  base: number,
  modifiers: readonly PlayerStatModifier[],
): ResolvedPlayerStat {
  assertFinite(base, `Base value for ${key}`);

  const relevant = modifiers
    .filter((modifier) => modifier.active && modifier.stat === key)
    .map((modifier, index) => ({ modifier, index }))
    .sort(
      (left, right) =>
        (left.modifier.priority ?? 0) - (right.modifier.priority ?? 0) ||
        left.index - right.index,
    );

  let value = base;
  const applied = relevant.map(({ modifier }) => {
    assertFinite(modifier.value, `Modifier ${modifier.id}`);
    const before = value;
    value = modifier.operation === "set" ? modifier.value : value + modifier.value;
    return { ...modifier, before, after: value };
  });

  if (
    key === "armorScore" ||
    key === "armorSlots" ||
    key === "maxHp" ||
    key === "maxStress"
  ) {
    value = Math.min(PLAYER_CAPACITY_MAXIMUM, value);
  }
  return { key, base, value, applied, available: true };
}

export function resolvePlayerStats(
  baseStats: PlayerBaseStats,
  modifiers: readonly PlayerStatModifier[],
): ResolvedPlayerStats {
  return Object.fromEntries(
    PLAYER_STAT_KEYS.map((key) => [
      key,
      resolvePlayerStat(key, baseStats[key], modifiers),
    ]),
  ) as ResolvedPlayerStats;
}

export function resolvePlayerCharacterStats(
  character: PlayerCharacterSheet,
  additionalModifiers: readonly PlayerStatModifier[] = [],
): ResolvedPlayerStats {
  const resolved = resolvePlayerStats(derivePlayerBaseStats(character), [
    ...character.modifiers,
    ...additionalModifiers,
    ...deriveEquipmentModifiers(character.equipment),
  ]);
  for (const [key, reason] of Object.entries(character.unavailableStats)) {
    const stat = resolved[key as PlayerStatKey];
    if (!stat || !reason) continue;
    stat.available = false;
    stat.unavailableReason = reason;
  }
  return resolved;
}

function effectAppliesToWeapon(
  effect: EquipmentStatEffect,
  source: PlayerEquipmentItem,
  weapon: PlayerEquipmentItem,
): boolean {
  if (source.equippedSlot === null || weapon.equippedSlot === null) return false;
  if (effect.scope === "self") return source.id === weapon.id;
  if (effect.scope === "allWeapons") return weapon.equippedSlot === "primary" || weapon.equippedSlot === "secondary";
  if (effect.scope === "primaryWeapon") return weapon.equippedSlot === "primary";
  if (effect.scope === "secondaryWeapon") return weapon.equippedSlot === "secondary";
  return false;
}

export function resolveWeaponAttack(
  character: PlayerCharacterSheet,
  weapon: PlayerEquipmentItem,
  options: {
    spellcast?: boolean;
    modifiers?: readonly PlayerStatModifier[];
  } = {},
): ResolvedWeaponAttack {
  if (weapon.equippedSlot !== "primary" && weapon.equippedSlot !== "secondary") {
    throw new Error("weapon-not-equipped");
  }
  const stats = resolvePlayerCharacterStats(character, options.modifiers);
  const trait = options.spellcast
    ? character.spellcastTrait
    : weapon.trait;
  if (!trait) {
    throw new Error(
      options.spellcast
        ? "missing-spellcast-source"
        : "missing-weapon-trait",
    );
  }
  if (character.unavailableStats[trait]) {
    throw new Error("missing-character-trait");
  }
  const scoped = character.equipment.flatMap((source) =>
    source.effects.filter(
      (effect): effect is EquipmentStatEffect =>
        effect.kind === "stat" &&
        equipmentEffectIsOn(source, effect) &&
        effectAppliesToWeapon(effect, source, weapon),
    ),
  );
  const scopedFor = (stat: PlayerStatKey) =>
    scoped.filter((effect) => effect.stat === stat).reduce((sum, effect) => sum + effect.value, 0);
  const traitValue = stats[trait].value + scopedFor(trait);
  const attackStatBonus = dualityRollBonus(stats, { attack: true }).total;
  const attackRollBonus = attackStatBonus + scopedFor("attackRolls");
  const spellcastRollBonus = options.spellcast
    ? dualityRollBonus(stats, { attack: true, spellcast: true }).total -
      attackStatBonus +
      scopedFor("spellcastRolls")
    : 0;
  const scopedBonus = scopedFor(trait) + scopedFor("attackRolls") + (options.spellcast ? scopedFor("spellcastRolls") : 0);

  return {
    item: weapon,
    trait,
    attackBonus: traitValue + attackRollBonus + spellcastRollBonus,
    traitValue,
    attackRollBonus,
    spellcastRollBonus,
    scopedBonus,
  };
}

/**
 * The weapon-scoped damage bonuses of every equipped item for one weapon.
 * `range` is the weapon's resolved range when a card changed it.
 */
export function resolveWeaponDamageBonus(
  character: PlayerCharacterSheet,
  weapon: PlayerEquipmentItem,
  stats: ResolvedPlayerStats,
  range: string | undefined = weapon.range,
): ResolvedWeaponDamageBonus {
  const resolved: ResolvedWeaponDamageBonus = { bonus: 0, sources: [] };
  for (const source of character.equipment) {
    for (const effect of source.effects) {
      if (
        effect.kind !== "stat" ||
        effect.stat !== "damageRolls" ||
        effect.scope === "character" ||
        !equipmentEffectIsOn(source, effect) ||
        !effectAppliesToWeapon(effect, source, weapon)
      ) {
        continue;
      }
      if (effect.valueStat && !stats[effect.valueStat].available) continue;
      const value =
        effect.value * (effect.valueStat ? stats[effect.valueStat].value : 1);
      if (value === 0) continue;
      // A bonus for targets within a range belongs to a weapon that reaches
      // no farther; a weapon of a longer range does not get it.
      if (effect.withinRange && !rangeIsWithin(range, effect.withinRange)) {
        continue;
      }
      resolved.bonus += value;
      resolved.sources.push({ name: source.name, value });
    }
  }
  return resolved;
}

export function activeResourceEffects(character: PlayerCharacterSheet) {
  return character.equipment.flatMap((item) =>
    item.equippedSlot === null
      ? []
      : item.effects
          .filter((effect) => effect.kind === "resource")
          .map((effect) => ({ item, effect })),
  );
}
