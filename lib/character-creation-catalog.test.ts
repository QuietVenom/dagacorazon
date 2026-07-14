import { describe, expect, it } from "vitest";
import {
  INITIAL_TRAIT_DISTRIBUTION,
  advancementMarks,
  advancementSourceTiers,
  characterCreationCatalog,
  CANONICAL_CLASS_IDS,
  getClassCreationDefinition,
  getClassItemLabel,
  getClassNarrativeQuestions,
  getTraitGuidance,
  INITIAL_TRAIT_KEYS,
  isClassItemForClass,
  resolveTraitGuidance,
  validateClassTraitRecommendations,
} from "@/lib/character-creation-catalog";
import { equipmentDefinitions, getEquipment } from "@/lib/equipment-catalog";

describe("character creation reference catalogs", () => {
  const verifiedRecommendations = {
    "class.bard": [0, -1, 1, 0, 2, 1],
    "class.druid": [1, 0, 1, 2, -1, 0],
    "class.guardian": [1, 2, -1, 0, 1, 0],
    "class.ranger": [2, 0, 1, 1, -1, 0],
    "class.rogue": [1, -1, 2, 0, 1, 0],
    "class.seraph": [0, 2, 0, 1, 1, -1],
    "class.sorcerer": [0, -1, 1, 2, 1, 0],
    "class.warrior": [2, 1, 0, 1, -1, 0],
    "class.wizard": [-1, 0, 0, 1, 1, 2],
  } as const;

  it("provides complete Class Items and canonical presets for all nine Classes", () => {
    const classes = Object.entries(characterCreationCatalog.classes);
    expect(classes).toHaveLength(9);

    for (const [classId, definition] of classes) {
      expect(definition.classItemOptionIds).toHaveLength(2);
      expect(
        Object.values(definition.traits)
          .filter((value): value is number => value !== null)
          .sort((a, b) => a - b),
      ).toEqual([...INITIAL_TRAIT_DISTRIBUTION]);
      expect(
        equipmentDefinitions[definition.equipment.primaryWeaponDefinitionId],
      ).toBeDefined();
      expect(
        equipmentDefinitions[definition.equipment.armorDefinitionId],
      ).toBeDefined();
      for (const itemId of definition.classItemOptionIds) {
        expect(isClassItemForClass(itemId, classId)).toBe(true);
        expect(getClassItemLabel(itemId, "en")).toBeTruthy();
        expect(getClassItemLabel(itemId, "es")).toBeTruthy();
        expect(getClassItemLabel(itemId, "pt-br")).toBeTruthy();
      }
      for (const language of ["en", "es", "pt-br"] as const) {
        const questions = getClassNarrativeQuestions(classId, language);
        expect(questions.background).toHaveLength(3);
        expect(questions.connections).toHaveLength(3);
        expect(questions.background.every(Boolean)).toBe(true);
        expect(questions.connections.every(Boolean)).toBe(true);
      }
    }
  });

  it("matches all nine recommendations verified from the official Class guides", () => {
    expect(CANONICAL_CLASS_IDS).toEqual(Object.keys(verifiedRecommendations));
    for (const classId of CANONICAL_CLASS_IDS) {
      const recommendation = getClassCreationDefinition(classId)?.traits;
      expect(
        INITIAL_TRAIT_KEYS.map((trait) => recommendation?.[trait]),
      ).toEqual(verifiedRecommendations[classId]);
    }
  });

  it("provides the exact localized Trait guidance shape with English fallback", () => {
    for (const language of ["en", "es", "pt-br"] as const) {
      for (const trait of INITIAL_TRAIT_KEYS) {
        const guidance = getTraitGuidance(trait, language);
        expect(guidance?.label).toBeTruthy();
        expect(guidance?.actionExamples).toHaveLength(3);
        expect(guidance?.description).toBeTruthy();
      }
    }
    expect(getTraitGuidance("agility", "es")?.label).toBe("Agilidad");
    expect(resolveTraitGuidance({}, "agility")?.label).toBe("Agility");
  });

  it("rejects missing Classes, missing Traits, duplicate modifiers, and unsupported values", () => {
    const missingClass = structuredClone(characterCreationCatalog.classes);
    delete (missingClass as Record<string, unknown>)["class.bard"];
    expect(() => validateClassTraitRecommendations(missingClass)).toThrow(
      "invalid-class-trait-recommendation-classes",
    );

    const missingTrait = structuredClone(characterCreationCatalog.classes);
    delete (missingTrait["class.bard"].traits as Record<string, unknown>)
      .agility;
    expect(() => validateClassTraitRecommendations(missingTrait)).toThrow(
      "invalid-class-trait-recommendation-shape:class.bard",
    );

    const duplicateModifier = structuredClone(characterCreationCatalog.classes);
    duplicateModifier["class.bard"].traits.agility = 2;
    expect(() =>
      validateClassTraitRecommendations(duplicateModifier),
    ).toThrow("invalid-class-trait-recommendation-distribution:class.bard");

    const unsupportedValue = structuredClone(characterCreationCatalog.classes);
    unsupportedValue["class.bard"].traits.agility = 3;
    expect(() => validateClassTraitRecommendations(unsupportedValue)).toThrow(
      "invalid-class-trait-recommendation-distribution:class.bard",
    );
  });

  it("keeps English mechanics authoritative while localizing content by ID", () => {
    const id = "equipment.physical-weapons.rapier";
    const english = getEquipment(id, "en");
    const spanish = getEquipment(id, "es");
    const portuguese = getEquipment(id, "pt-br");

    expect(english?.name).toBe("Rapier");
    expect(spanish?.name).not.toBe(english?.name);
    expect(portuguese?.name).not.toBe(english?.name);
    expect(spanish?.damage).toBe(english?.damage);
    expect(portuguese?.trait).toBe(english?.trait);
    expect(spanish?.effects).toEqual(english?.effects);
  });

  it("retains the complete multiline Druid and Wizard Class Item text", () => {
    expect(getClassCreationDefinition("class.druid")?.classItemOptionIds).toEqual([
      "class-item.druid.rocks-and-bones",
      "class-item.druid.strange-pendant",
    ]);
    expect(getClassCreationDefinition("class.wizard")?.classItemOptionIds).toEqual([
      "class-item.wizard.translation-book",
      "class-item.wizard.elemental-pet",
    ]);
    expect(getClassItemLabel("class-item.druid.strange-pendant", "en")).toBe(
      "A strange pendant found in the dirt",
    );
    expect(getClassItemLabel("class-item.wizard.elemental-pet", "en")).toBe(
      "A tiny, harmless elemental pet",
    );
  });

  it("declares carried source-Tier marks and distinct two-point opportunities", () => {
    expect(advancementSourceTiers("hitPoints")).toEqual([2, 3, 4]);
    expect(advancementSourceTiers("subclass")).toEqual([3, 4]);
    expect(advancementSourceTiers("proficiency")).toEqual([3, 4]);
    expect(advancementMarks("proficiency", 3)).toBe(1);
    expect(advancementMarks("proficiency", 4)).toBe(1);
    expect(characterCreationCatalog.advancements.proficiency.slotCost).toBe(2);
    expect(characterCreationCatalog.advancements.multiclass.slotCost).toBe(2);
    expect(characterCreationCatalog.oncePerCharacter).toContain("multiclass");
    expect(characterCreationCatalog.mutualExclusions).toContainEqual([
      "subclass",
      "multiclass",
    ]);
  });
});
