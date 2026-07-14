import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { describe, expect, it } from "vitest";
import {
  PLAYER_STAT_KEYS,
  activeResourceEffects,
  characterTier,
  resolvePlayerCharacterStats,
  resolvePlayerStat,
  resolvePlayerStats,
  resolveWeaponAttack,
  type PlayerCharacterSheet,
  type PlayerEquipmentItem,
  type PlayerStatModifier,
} from "./player-character";

const modifier = (
  overrides: Partial<PlayerStatModifier> = {},
): PlayerStatModifier => ({
  id: "test-modifier",
  stat: "evasion",
  operation: "add",
  value: 2,
  active: true,
  source: { id: "test-source", type: "equipment", label: "Test source" },
  ...overrides,
});

const item = (
  overrides: Partial<PlayerEquipmentItem>,
): PlayerEquipmentItem => ({
  id: "item",
  name: "Item",
  category: "Physical Weapon",
  equippedSlot: null,
  trait: "agility",
  range: "Melee",
  damage: "d8",
  damageType: "Physical",
  features: [],
  effects: [],
  ...overrides,
});

const characterWith = (...equipment: PlayerEquipmentItem[]): PlayerCharacterSheet => ({
  ...createTestPlayerCharacter(),
  modifiers: [],
  equipment,
});

describe("player character stat resolver", () => {
  it("derives the canonical Daggerheart Tier from level", () => {
    expect([1, 2, 4, 5, 7, 8, 10].map(characterTier)).toEqual([1, 2, 2, 3, 3, 4, 4]);
  });

  it("keeps the base value when there are no active modifiers", () => {
    expect(resolvePlayerStat("evasion", 10, []).value).toBe(10);
  });

  it("applies active modifiers and preserves their trace", () => {
    const result = resolvePlayerStat("evasion", 10, [modifier()]);
    expect(result.value).toBe(12);
    expect(result.applied).toMatchObject([
      { id: "test-modifier", before: 10, after: 12 },
    ]);
  });

  it("uses priority and insertion order for deterministic set and add operations", () => {
    const result = resolvePlayerStat("evasion", 10, [
      modifier({ id: "late-add", value: 3, priority: 20 }),
      modifier({ id: "set-first", operation: "set", value: 12, priority: 10 }),
      modifier({ id: "late-add-second", value: 1, priority: 20 }),
    ]);
    expect(result.value).toBe(16);
    expect(result.applied.map(({ id }) => id)).toEqual([
      "set-first",
      "late-add",
      "late-add-second",
    ]);
  });

  it("resolves every canonical stat key, including both roll keys", () => {
    const result = resolvePlayerStats(
      createTestPlayerCharacter().baseStats,
      createTestPlayerCharacter().modifiers,
    );
    expect(Object.keys(result)).toEqual(PLAYER_STAT_KEYS);
    expect(result.attackRolls.value).toBe(0);
    expect(result.spellcastRolls.value).toBe(0);
  });

  it("rejects non-finite values", () => {
    expect(() => resolvePlayerStat("evasion", Number.NaN, [])).toThrow(
      "Base value for evasion must be a finite number.",
    );
  });
});

describe("equipped equipment effects", () => {
  it("applies Warhammer Evasion -1 only while equipped", () => {
    const warhammer = item({
      id: "warhammer",
      effects: [{ id: "heavy", kind: "stat", stat: "evasion", operation: "add", value: -1, scope: "character" }],
    });
    expect(resolvePlayerCharacterStats(characterWith(warhammer)).evasion.value).toBe(10);
    expect(resolvePlayerCharacterStats(characterWith({ ...warhammer, equippedSlot: "primary" })).evasion.value).toBe(9);
  });

  it("applies Longbow Finesse -1 only while equipped", () => {
    const longbow = item({
      id: "longbow",
      trait: "finesse",
      effects: [{ id: "cumbersome", kind: "stat", stat: "finesse", operation: "add", value: -1, scope: "character" }],
    });
    expect(resolvePlayerCharacterStats(characterWith(longbow)).finesse.value).toBe(0);
    expect(resolvePlayerCharacterStats(characterWith({ ...longbow, equippedSlot: "primary" })).finesse.value).toBe(-1);
  });

  it("applies Broadsword Reliable only to its own attack", () => {
    const broadsword = item({
      id: "broadsword",
      equippedSlot: "primary",
      effects: [{ id: "reliable", kind: "stat", stat: "attackRolls", operation: "add", value: 1, scope: "self" }],
    });
    const dagger = item({ id: "dagger", equippedSlot: "secondary" });
    const character = characterWith(broadsword, dagger);
    expect(resolveWeaponAttack(character, broadsword).attackBonus).toBe(2);
    expect(resolveWeaponAttack(character, dagger).attackBonus).toBe(1);
  });

  it("increases Armor Score and Armor Slots together and caps both at 12", () => {
    const armor = item({
      id: "armor",
      category: "Armor",
      equippedSlot: "armor",
      baseScore: 12,
      baseThresholds: "5 / 11",
      effects: [],
    });
    const shield = item({
      id: "round-shield",
      category: "Secondary Weapon",
      equippedSlot: "secondary",
      effects: [{ id: "protective", kind: "stat", stat: "armorScore", operation: "add", value: 1, scope: "character" }],
    });
    const stats = resolvePlayerCharacterStats(characterWith(armor, shield));
    expect(stats.armorScore.value).toBe(12);
    expect(stats.armorSlots.value).toBe(12);
    expect(stats.majorThreshold.value).toBe(6);
    expect(stats.severeThreshold.value).toBe(12);
  });

  it("applies Channeling only to an identified Spellcast Roll", () => {
    const armor = item({
      id: "channeling-armor",
      category: "Armor",
      equippedSlot: "armor",
      baseScore: 3,
      effects: [{ id: "channeling", kind: "stat", stat: "spellcastRolls", operation: "add", value: 1, scope: "character" }],
    });
    const weapon = item({ id: "wand", category: "Magic Weapon", equippedSlot: "primary", trait: "instinct" });
    const character = characterWith(armor, weapon);
    expect(resolveWeaponAttack(character, weapon).attackBonus).toBe(2);
    expect(resolveWeaponAttack(character, weapon, { spellcast: true }).attackBonus).toBe(3);
  });

  it("supports Savior Chainmail's six trait penalties and Evasion penalty", () => {
    const stats = ["agility", "strength", "finesse", "instinct", "presence", "knowledge", "evasion"] as const;
    const armor = item({
      id: "savior-chainmail",
      category: "Armor",
      equippedSlot: "armor",
      baseScore: 6,
      effects: stats.map((stat) => ({ id: `difficult-${stat}`, kind: "stat" as const, stat, operation: "add" as const, value: -1, scope: "character" as const })),
    });
    const resolved = resolvePlayerCharacterStats(characterWith(armor));
    for (const stat of stats) expect(resolved[stat].value).toBe(createTestPlayerCharacter().baseStats[stat] - 1);
  });

  it("exposes Rapier actions only while equipped", () => {
    const rapier = item({
      id: "rapier",
      effects: [{ id: "quick", kind: "resource", resource: "stress", operation: "mark", amount: 1 }],
    });
    expect(activeResourceEffects(characterWith(rapier))).toHaveLength(0);
    expect(activeResourceEffects(characterWith({ ...rapier, equippedSlot: "primary" }))).toMatchObject([
      { item: { id: "rapier" }, effect: { resource: "stress", operation: "mark", amount: 1 } },
    ]);
  });
});
