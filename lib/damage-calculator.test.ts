import { describe, expect, it } from "vitest";
import {
  applyDamageOutcome,
  damageOutcome,
  freeArmorSlots,
  freeHitPoints,
  type DamageInput,
} from "@/lib/damage-calculator";
import {
  resolvePlayerCharacterStats,
  type PlayerCharacterSheet,
} from "@/lib/player-character";
import { PlayerResourceError } from "@/lib/player-resource";
import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";

const thresholds = { major: 16, severe: 31 };
const outcome = (input: Partial<DamageInput> & { damage: number }) =>
  damageOutcome({ resistance: false, armorSlot: false, thresholds, ...input });

describe("damage outcome", () => {
  it("marks 2 Hit Points between the thresholds", () => {
    expect(outcome({ damage: 27 })).toEqual({
      finalDamage: 27,
      severity: "major",
      hitPoints: 2,
      armorSlots: 0,
    });
  });

  it("halves the damage for resistance before the thresholds, rounding up", () => {
    expect(outcome({ damage: 27, resistance: true })).toMatchObject({
      finalDamage: 14,
      severity: "minor",
      hitPoints: 1,
    });
    expect(outcome({ damage: 31, resistance: true }).finalDamage).toBe(16);
    expect(outcome({ damage: 1, resistance: true }).finalDamage).toBe(1);
  });

  it("steps the severity down once for an Armor Slot", () => {
    expect(outcome({ damage: 27, armorSlot: true })).toMatchObject({
      severity: "minor",
      hitPoints: 1,
      armorSlots: 1,
    });
    expect(outcome({ damage: 40, armorSlot: true })).toMatchObject({
      severity: "major",
      hitPoints: 2,
      armorSlots: 1,
    });
  });

  it("applies resistance first and then the Armor Slot", () => {
    expect(outcome({ damage: 27, resistance: true, armorSlot: true })).toEqual({
      finalDamage: 14,
      severity: "none",
      hitPoints: 0,
      armorSlots: 1,
    });
  });

  it("reads each threshold as reached at its own number", () => {
    expect(outcome({ damage: 15 }).severity).toBe("minor");
    expect(outcome({ damage: 16 }).severity).toBe("major");
    expect(outcome({ damage: 30 }).severity).toBe("major");
    expect(outcome({ damage: 31 }).severity).toBe("severe");
    expect(outcome({ damage: 31 }).hitPoints).toBe(3);
    expect(outcome({ damage: 1 }).severity).toBe("minor");
  });

  it("marks nothing, and no Armor Slot, when there is no damage", () => {
    expect(outcome({ damage: 0, armorSlot: true })).toEqual({
      finalDamage: 0,
      severity: "none",
      hitPoints: 0,
      armorSlots: 0,
    });
  });
});

describe("applying a damage outcome", () => {
  const base = createTestPlayerCharacter();
  const stats = resolvePlayerCharacterStats(base);
  const character = (
    marked: Partial<PlayerCharacterSheet["marked"]>,
  ): PlayerCharacterSheet => ({ ...base, marked: { ...base.marked, ...marked } });
  const maxHp = stats.maxHp.value;
  const maxArmor = stats.armorSlots.value;

  it("has a character with Armor Slots and Hit Points to test with", () => {
    expect(maxHp).toBeGreaterThanOrEqual(3);
    expect(maxArmor).toBeGreaterThanOrEqual(1);
  });

  it("marks the Armor Slot and the Hit Points and nothing else", () => {
    const before = character({ hp: 0, armorSlots: 0 });
    const applied = applyDamageOutcome(
      before,
      outcome({ damage: 27, armorSlot: true }),
      stats,
    );

    expect(applied).toMatchObject({ hitPoints: 1, armorSlots: 1 });
    expect(applied.character).toEqual({
      ...before,
      marked: { ...before.marked, hp: 1, armorSlots: 1 },
    });
  });

  it("marks the free Hit Points and loses the rest", () => {
    const before = character({ hp: maxHp - 2 });
    const applied = applyDamageOutcome(before, outcome({ damage: 31 }), stats);

    expect(applied.hitPoints).toBe(2);
    expect(applied.character.marked.hp).toBe(maxHp);
    expect(freeHitPoints(applied.character, stats)).toBe(0);
  });

  it("changes nothing when no Armor Slot is free for the one it asks for", () => {
    const before = character({ armorSlots: maxArmor });
    expect(freeArmorSlots(before, stats)).toBe(0);
    expect(() =>
      applyDamageOutcome(before, outcome({ damage: 27, armorSlot: true }), stats),
    ).toThrow(PlayerResourceError);
  });

  it("does not change the character it was given", () => {
    const before = character({ hp: 1 });
    applyDamageOutcome(before, outcome({ damage: 31 }), stats);
    expect(before.marked.hp).toBe(1);
  });
});
