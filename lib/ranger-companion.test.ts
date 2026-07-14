import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { describe, expect, it } from "vitest";
import {
  RANGER_COMPANION_DEFINITION_ID,
  RANGER_COMPANION_SOURCE_REF,
  RANGER_COMPANION_TRAINING,
  RANGER_COMPANION_TRAINING_IDS,
  RangerCompanionError,
  assertValidRangerCompanion,
  completeRangerCompanionLongRest,
  completeRangerCompanionRest,
  createRangerCompanion,
  executeRangerCompanionAction,
  markRangerCompanionStress,
  rangerCompanionModifiers,
  resolveRangerCompanion,
  type RangerCompanionRecord,
  type RangerCompanionTrainingSelection,
} from "@/lib/ranger-companion";

const character = (overrides: Partial<ReturnType<typeof createTestPlayerCharacter>> = {}) => ({
  ...createTestPlayerCharacter(),
  ...overrides,
  baseStats: { ...createTestPlayerCharacter().baseStats, level: 8, proficiency: 3, ...(overrides.baseStats ?? {}) },
  marked: { ...createTestPlayerCharacter().marked, ...(overrides.marked ?? {}) },
});

const trained = (...training: RangerCompanionTrainingSelection[]): RangerCompanionRecord => ({
  ...createRangerCompanion(),
  training,
});

describe("Ranger Companion definitions and resolver", () => {
  it("defines all eight canonical Training options with official provenance", () => {
    expect(Object.keys(RANGER_COMPANION_TRAINING)).toEqual([...RANGER_COMPANION_TRAINING_IDS]);
    for (const definition of Object.values(RANGER_COMPANION_TRAINING)) {
      expect(definition.sourceRef).toEqual(RANGER_COMPANION_SOURCE_REF);
      expect(definition.rulesText).not.toBe("");
    }
  });

  it("resolves the official untrained profile", () => {
    const resolved = resolveRangerCompanion(createRangerCompanion(), 1);
    expect(resolved).toMatchObject({ evasion: 10, maxStress: 3, trainingBudget: 0 });
    expect(resolved.experiences).toEqual([
      expect.objectContaining({ id: "companion-experience-1", modifier: 2 }),
      expect.objectContaining({ id: "companion-experience-2", modifier: 2 }),
    ]);
    expect(resolved.attack).toEqual({ range: "Melee", damageDie: 6, type: "physical" });
  });

  it("derives Intelligent, Vicious, Resilient, Aware, and Light in the Dark", () => {
    const companion = trained(
      { optionId: "intelligent", experienceId: "companion-experience-1" },
      { optionId: "vicious", branch: "damage" },
      { optionId: "vicious", branch: "range" },
      { optionId: "resilient" },
      { optionId: "aware" },
      { optionId: "light-in-the-dark" },
    );
    const resolved = resolveRangerCompanion(companion, 7);
    expect(resolved.experiences[0].modifier).toBe(3);
    expect(resolved).toMatchObject({ evasion: 12, maxStress: 4 });
    expect(resolved.attack).toEqual({ range: "Very Close", damageDie: 8, type: "physical" });
    expect(rangerCompanionModifiers(resolved)).toMatchObject([{ stat: "maxHope", value: 1 }]);
  });

  it("validates option repeat limits, budget, branches, and Experience targets", () => {
    expect(() => assertValidRangerCompanion(trained({ optionId: "aware" }, { optionId: "aware" }), 2)).toThrow(RangerCompanionError);
    expect(() => assertValidRangerCompanion(trained({ optionId: "bonded" }, { optionId: "bonded" }), 3)).toThrow("invalid-ranger-companion");
    expect(() => assertValidRangerCompanion(trained({ optionId: "intelligent", experienceId: "unknown" }), 2)).toThrow("invalid-ranger-companion");
    expect(() => assertValidRangerCompanion({ ...createRangerCompanion(), training: [{ optionId: "vicious" } as never] }, 2)).toThrow("invalid-ranger-companion");
  });
});

describe("Ranger Companion runtime", () => {
  it("marks exactly one Stress, becomes unavailable, and returns on Long Rest", () => {
    const almostOut = { ...createRangerCompanion(), markedStress: 2 };
    const unavailable = markRangerCompanionStress(almostOut, 1);
    expect(unavailable).toMatchObject({ markedStress: 3, available: false });
    expect(() => markRangerCompanionStress(unavailable, 1)).toThrow("companion-unavailable");
    expect(completeRangerCompanionLongRest(unavailable)).toMatchObject({ markedStress: 2, available: true });
    expect(completeRangerCompanionRest({ ...createRangerCompanion(), markedStress: 1, creatureComfortUsed: true }, "short")).toMatchObject({ markedStress: 1, creatureComfortUsed: false });
  });

  it("clears the number of the downtime move from owner and Companion, each within their marks", () => {
    const result = executeRangerCompanionAction({
      character: character({ marked: { ...createTestPlayerCharacter().marked, stress: 1 } }),
      companion: { ...createRangerCompanion(), markedStress: 3, available: false },
      action: "downtime-clear-stress",
      amount: 5,
    });
    // Both clear 5: the owner had 1 to clear, the Companion 3.
    expect(result.character.marked.stress).toBe(0);
    // SRD: a Companion that marked its last Stress stays unavailable "until
    // the start of your next long rest". Downtime lowers its Stress only.
    expect(result.companion).toMatchObject({ markedStress: 0, available: false });
  });

  it("stores an absent Companion with cleared Stress, never an available one with all Stress marked", () => {
    const absent = { ...createRangerCompanion(), markedStress: 0, available: false };
    expect(() => assertValidRangerCompanion(absent, 1)).not.toThrow();
    expect(() =>
      assertValidRangerCompanion({ ...absent, markedStress: 3 }, 1),
    ).not.toThrow();
    expect(() =>
      assertValidRangerCompanion(
        { ...createRangerCompanion(), markedStress: 3, available: true },
        1,
      ),
    ).toThrow("invalid-ranger-companion");
  });

  it("uses owner Proficiency for sourced damage without an external target", () => {
    const result = executeRangerCompanionAction({ character: character(), companion: createRangerCompanion(), action: "attack-damage", requestId: "damage-1" });
    expect(result.rollRequests[0]).toMatchObject({ id: "damage-1", rollType: "damage", source: { definitionId: RANGER_COMPANION_DEFINITION_ID } });
    expect(result.rollRequests[0].dice).toHaveLength(3);
    expect(JSON.stringify(result)).not.toContain("adversaryId");
  });

  it("spends Hope only when an Experience is explicitly selected", () => {
    const owner = character({ marked: { ...createTestPlayerCharacter().marked, hope: 2 } });
    const passive = executeRangerCompanionAction({ character: owner, companion: createRangerCompanion(), action: "command" });
    expect(passive.character.marked.hope).toBe(2);
    const confirmed = executeRangerCompanionAction({ character: owner, companion: createRangerCompanion(), action: "command", spendHopeForExperience: true, experienceId: "companion-experience-1" });
    expect(confirmed.character.marked.hope).toBe(1);
    expect(confirmed.rollRequests[0].modifier).toBeGreaterThan(passive.rollRequests[0].modifier);
  });

  it("applies Creature Comfort and Armored atomically within global bounds", () => {
    const companion = trained({ optionId: "creature-comfort" }, { optionId: "armored" });
    const comfort = executeRangerCompanionAction({ character: character({ marked: { ...createTestPlayerCharacter().marked, stress: 1 } }), companion: { ...companion, markedStress: 1 }, action: "creature-comfort-stress" });
    expect(comfort.character.marked.stress).toBe(0);
    expect(comfort.companion).toMatchObject({ markedStress: 0, creatureComfortUsed: true });
    const noArmor = character({ baseStats: { ...createTestPlayerCharacter().baseStats, level: 8, armorSlots: 0 }, marked: { ...createTestPlayerCharacter().marked, armorSlots: 0 }, equipment: [] });
    expect(() => executeRangerCompanionAction({ character: noArmor, companion, action: "take-damage", useArmored: true })).toThrow("armor-limit");
    expect(companion.markedStress).toBe(0);
  });

  it("rolls Bonded from unmarked Companion Stress without gating or processing its result", () => {
    const companion = { ...trained({ optionId: "bonded" }), markedStress: 1 };
    const owner = character({ marked: { ...createTestPlayerCharacter().marked, hp: 0 } });
    const result = executeRangerCompanionAction({ character: owner, companion, action: "bonded", requestId: "bonded-1" });
    expect(result.rollRequests[0]).toMatchObject({
      id: "bonded-1",
      rollType: "feature",
      dice: [{ sides: 6, tone: "neutral" }, { sides: 6, tone: "neutral" }],
      source: { definitionId: RANGER_COMPANION_DEFINITION_ID, actionId: "bonded" },
    });
    expect(result.character).toEqual(owner);
    expect(result.companion).toEqual(companion);
    expect(result.guidance[0]).toContain("manually");
  });
});
