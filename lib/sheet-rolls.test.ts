import { describe, expect, it } from "vitest";
import {
  applyRollBonus,
  mergePreparedRoll,
  sheetAttackRoll,
  sheetDamageRoll,
  sheetExperienceRoll,
  sheetTraitRoll,
} from "@/lib/sheet-rolls";

const characterId = "character-1";
const bonus = { id: "experience-1", label: "Sailor", value: 2 };

describe("Sheet rolls", () => {
  it("prepares a trait's Duality Roll with its modifier", () => {
    const roll = sheetTraitRoll({ characterId, trait: "agility", modifier: 3, label: "Agility" });
    expect(roll.dice).toEqual([
      { sides: 12, tone: "hope" },
      { sides: 12, tone: "fear" },
    ]);
    expect(roll).toMatchObject({ rollType: "trait", trait: "agility", modifier: 3, label: "Agility" });
  });

  it("prepares an attack as a Duality Roll that names its weapon", () => {
    const roll = sheetAttackRoll({
      characterId,
      sourceId: "longsword",
      trait: "strength",
      modifier: 4,
      label: "Longsword · Attack",
    });
    expect(roll).toMatchObject({ rollType: "attack", trait: "strength", modifier: 4 });
    expect(roll.source.featureId).toBe("longsword");
  });

  it("rolls one damage die per point of Proficiency and joins the flat bonuses", () => {
    const roll = sheetDamageRoll({
      characterId,
      sourceId: "longsword",
      proficiency: 4,
      damage: "d10+3",
      bonus: 10,
      damageType: "Physical",
      label: "Longsword · Damage",
    });
    expect(roll?.dice).toHaveLength(4);
    expect(roll?.dice.every((die) => die.sides === 10 && die.tone === "damage")).toBe(true);
    expect(roll).toMatchObject({ rollType: "damage", modifier: 13, damageType: "physical" });
  });

  it("offers no damage roll for dice the app cannot roll", () => {
    expect(
      sheetDamageRoll({
        characterId,
        sourceId: "odd",
        proficiency: 2,
        damage: "special",
        bonus: 0,
        damageType: "Magic",
        label: "Odd",
      }),
    ).toBeNull();
  });

  it("adds an Experience to the Duality Roll being prepared", () => {
    const trait = sheetTraitRoll({ characterId, trait: "agility", modifier: 3, label: "Agility" });
    const next = applyRollBonus(trait, { bonus }, sheetExperienceRoll({ characterId, bonus }));
    expect(next.modifier).toBe(5);
    expect(next.trait).toBe("agility");
    expect(next.bonuses).toEqual([bonus]);
  });

  it("prepares the Experience alone when no Duality Roll is waiting", () => {
    const fallback = sheetExperienceRoll({ characterId, bonus });
    const damage = sheetDamageRoll({
      characterId,
      sourceId: "longsword",
      proficiency: 1,
      damage: "d8",
      bonus: 0,
      damageType: "Physical",
      label: "Damage",
    });
    expect(applyRollBonus(null, { bonus }, fallback)).toBe(fallback);
    expect(applyRollBonus(damage, { bonus }, fallback)).toBe(fallback);
    expect(fallback).toMatchObject({ modifier: 2, bonusOnly: true });
  });

  it("keeps a waiting Experience when the trait is chosen after it", () => {
    const waiting = sheetExperienceRoll({ characterId, bonus });
    const trait = sheetTraitRoll({ characterId, trait: "presence", modifier: 1, label: "Presence" });
    const merged = mergePreparedRoll(waiting, trait);
    expect(merged).toMatchObject({ trait: "presence", modifier: 3 });
    expect(merged.bonuses).toEqual([bonus]);
    expect(merged.bonusOnly).toBeUndefined();
  });

  it("does not carry a bonus into a damage roll or another character's roll", () => {
    const waiting = sheetExperienceRoll({ characterId, bonus });
    const other = sheetTraitRoll({ characterId: "character-2", trait: "presence", modifier: 1, label: "Presence" });
    expect(mergePreparedRoll(waiting, other)).toBe(other);
    const first = sheetTraitRoll({ characterId, trait: "agility", modifier: 3, label: "Agility" });
    const second = sheetTraitRoll({ characterId, trait: "presence", modifier: 1, label: "Presence" });
    expect(mergePreparedRoll(first, second)).toBe(second);
  });
});
