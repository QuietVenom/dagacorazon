import { describe, expect, it } from "vitest";
import {
  createCharacterCardInstance,
  getCardActionAvailability,
} from "@/lib/card-runtime";
import {
  createEmptyPlayerCharacterRecord,
  playerCharacterOperationReadiness,
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  getPlayerResourceError,
} from "@/lib/player-resource";
import { resolvePlayerCharacterStats } from "@/lib/player-character";
import { equipmentDefinitions, getEquipment } from "@/lib/equipment-catalog";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

const definitions = createTestPlayerCharacterDefinitions();

describe("partial player character projection", () => {
  it("shows universal supplies, potion rules, class item, and owned equipment once", () => {
    const record = createTestPlayerCharacterRecord();
    record.creation.equipment.potionDefinitionId = "equipment.consumables.minor-health-potion";
    record.creation.equipment.classItemOptionId = "class-item.sorcerer.family-heirloom";
    const inventory = projectPlayerCharacterRecord(record, "en", definitions).character.inventory ?? [];
    expect(inventory.filter((item) => item.category === "Supply")).toHaveLength(3);
    expect(inventory.find((item) => item.id === "equipment.consumables.minor-health-potion")?.description).toMatch(/1d4/);
    expect(inventory.find((item) => item.id === "class-item.sorcerer.family-heirloom")).toBeDefined();
    expect(inventory.filter((item) => item.equipmentInstanceId === "hand-runes")).toHaveLength(1);
    expect(projectPlayerCharacterRecord(record, "en", definitions).character.gold?.handfuls).toBe(1);
  });

  it("presents a rules-bearing relic without inventing a new modifier", () => {
    const record = createEmptyPlayerCharacterRecord({});
    record.equipment.push({ id: "owned-relic", definitionId: "equipment.loot.bolster-relic", equippedSlot: null });
    const projected = projectPlayerCharacterRecord(record, "en", { equipment: equipmentDefinitions });
    expect(projected.character.inventory?.find((item) => item.id === "owned-relic")?.description).toMatch(/Strength/);
    expect(projected.character.modifiers).toEqual([]);
  });

  it("reads the SRD armor score even when JSON stores it as a numeric string", () => {
    expect(getEquipment("equipment.armor.leather-armor", "en")?.baseScore).toBe(3);
  });
  it("projects automatic Level effects and every completed numeric Advancement", () => {
    const record = createTestPlayerCharacterRecord(2);
    record.progression.levels[0].advancements = [
      {
        kind: "experiences",
        sourceTier: 2,
        experienceIds: ["read-the-room", "old-magic"],
      },
      { kind: "hitPoints", sourceTier: 2 },
    ];

    const projected = projectPlayerCharacterRecord(record, "en", definitions);
    expect(projected.projectedStats.proficiency).toEqual({
      available: true,
      value: 2,
    });
    expect(projected.projectedStats.maxHp).toEqual({
      available: true,
      value: 7,
    });
    expect(projected.character.experiences).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "read-the-room", modifier: 3 }),
        expect.objectContaining({ id: "old-magic", modifier: 3 }),
      ]),
    );
  });

  it("distinguishes missing Class and Traits from explicit numeric zero", () => {
    const partial = createEmptyPlayerCharacterRecord({
    });
    partial.creation.traits.agility = 0;

    const projected = projectPlayerCharacterRecord(partial, "en");
    expect(projected.projectedStats.evasion).toEqual({
      available: false,
      reason: "missing-class",
    });
    expect(projected.projectedStats.agility).toEqual({
      available: true,
      value: 0,
    });
    expect(projected.projectedStats.strength).toEqual({
      available: false,
      reason: "missing-trait",
    });
    expect(
      playerCharacterOperationReadiness(projected, ["agility"]),
    ).toEqual({ ready: true });
    expect(
      playerCharacterOperationReadiness(projected, ["strength"]),
    ).toEqual({ ready: false, reason: "missing-trait" });
  });

  it("keeps independent resource corrections available when a maximum is missing", () => {
    const partial = createEmptyPlayerCharacterRecord({
    });
    partial.marked.hp = 1;
    const projected = projectPlayerCharacterRecord(partial, "en");
    const stats = resolvePlayerCharacterStats(projected.character);

    expect(
      getPlayerResourceError(
        projected.character,
        "hp",
        "clear",
        1,
        stats,
      ),
    ).toBeUndefined();
    expect(
      getPlayerResourceError(
        projected.character,
        "hp",
        "mark",
        1,
        stats,
      ),
    ).toBe("missing-character-context");
  });

  it("derives no Spellcast source for a non-spellcasting Foundation", () => {
    const record = createEmptyPlayerCharacterRecord({
    });
    record.cards.push(
      createCharacterCardInstance({
        id: "warrior-class",
        definitionId: "class.warrior",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "brave-foundation",
        definitionId: "subclass.warrior.call-of-the-brave.foundation",
        location: { kind: "always" },
      }),
    );
    record.creation.classCardInstanceId = "warrior-class";
    record.creation.foundationCardInstanceId = "brave-foundation";

    const projected = projectPlayerCharacterRecord(record, "en");
    expect(projected.character.spellcastTraits).toEqual([]);
    expect(projected.character.spellcastTrait).toBeUndefined();
  });

  it("derives one Foundation source as the convenience source", () => {
    const projected = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "en",
      definitions,
    );
    expect(projected.character.spellcastTraits).toEqual(["instinct"]);
    expect(projected.character.spellcastTrait).toBe("instinct");
  });

  it("derives multiple valid Foundation sources without order precedence", () => {
    const record = createTestPlayerCharacterRecord(5);
    record.cards.push(
      createCharacterCardInstance({
        id: "seraph",
        definitionId: "class.seraph",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "divine-wielder",
        definitionId: "subclass.seraph.divine-wielder.foundation",
        location: { kind: "always" },
      }),
    );
    record.progression.levels[3].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "seraph",
        domain: "Valor",
        foundationCardInstanceId: "divine-wielder",
      },
      null,
    ];

    const projected = projectPlayerCharacterRecord(record, "en", definitions);
    expect(projected.character.spellcastTraits).toEqual([
      "instinct",
      "strength",
    ]);
    expect(projected.character.spellcastTrait).toBeUndefined();
    expect(projected.character.spellcastSources).toEqual([
      expect.objectContaining({
        instanceId: "divine-wielder",
        trait: "strength",
        value: -1,
      }),
      expect.objectContaining({
        trait: "instinct",
        value: 2,
      }),
    ]);
    expect(projected.character.recommendedSpellcastSourceId).toBe(
      "primal-origin",
    );
  });

  it("projects both carried optional Proficiency opportunities to the normal Level 10 maximum", () => {
    const record = createTestPlayerCharacterRecord(10);
    record.progression.levels[6].advancements = [
      { kind: "proficiency", sourceTier: 3 },
      null,
    ];
    record.progression.levels[7].advancements = [
      { kind: "proficiency", sourceTier: 4 },
      null,
    ];

    const projected = projectPlayerCharacterRecord(record, "en", definitions);

    expect(projected.projectedStats.proficiency).toEqual({
      available: true,
      value: 6,
    });
  });

  it("names a Multiclass Subclass by its highest card", () => {
    const record = createTestPlayerCharacterRecord(8);
    record.cards.push(
      createCharacterCardInstance({
        id: "bard-secondary",
        definitionId: "class.bard",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "troubadour-secondary",
        definitionId: "subclass.bard.troubadour.foundation",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "troubadour-specialization",
        definitionId: "subclass.bard.troubadour.specialization",
        location: { kind: "always" },
      }),
    );
    record.progression.levels[3].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "bard-secondary",
        domain: "Grace",
        foundationCardInstanceId: "troubadour-secondary",
      },
      null,
    ];
    record.progression.levels[6].advancements = [
      {
        kind: "subclass",
        sourceTier: 4,
        cardInstanceId: "troubadour-specialization",
      },
      null,
    ];

    const projected = projectPlayerCharacterRecord(record, "en", definitions);
    expect(projected.character.multiclass).toEqual([
      { className: "Bard", subclass: "Troubadour — Specialization" },
    ]);
  });

  it("projects the secondary Class Feature but not its Hope Feature or starting statistics", () => {
    const record = createTestPlayerCharacterRecord(5);
    record.cards.push(
      createCharacterCardInstance({
        id: "bard-secondary",
        definitionId: "class.bard",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "troubadour-secondary",
        definitionId: "subclass.bard.troubadour.foundation",
        location: { kind: "always" },
      }),
    );
    record.progression.levels[3].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "bard-secondary",
        domain: "Grace",
        foundationCardInstanceId: "troubadour-secondary",
      },
      null,
    ];

    const projected = projectPlayerCharacterRecord(record, "en", definitions);
    const secondaryFeatures = projected.character.features.filter(
      (feature) => feature.source === "Bard",
    );
    const secondaryCard = projected.resolvedCards.find(
      (card) => card.id === "class.bard",
    );

    expect(projected.character.domains).toContain("Grace");
    expect(projected.character.multiclass).toEqual([
      { className: "Bard", subclass: "Troubadour — Foundation" },
    ]);
    expect(secondaryFeatures.map((feature) => feature.name)).toContain("Rally");
    expect(secondaryFeatures.map((feature) => feature.name)).not.toContain(
      "Make a Scene",
    );
    expect(secondaryCard?.content.features.map((feature) => feature.name)).toEqual([
      "Rally",
    ]);
    expect(secondaryCard?.features.map((feature) => feature.id)).toEqual([
      "rally",
    ]);
    expect(projected.projectedStats.evasion).toEqual({
      available: true,
      value: 10,
    });
    expect(projected.projectedStats.maxHp).toEqual({
      available: true,
      value: 6,
    });
  });

  it("does not recommend a Foundation when the highest Spellcast values tie", () => {
    const record = createTestPlayerCharacterRecord(5);
    record.creation.traits.strength = 2;
    record.cards.push(
      createCharacterCardInstance({
        id: "seraph",
        definitionId: "class.seraph",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "divine-wielder",
        definitionId: "subclass.seraph.divine-wielder.foundation",
        location: { kind: "always" },
      }),
    );
    record.progression.levels[3].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "seraph",
        domain: "Valor",
        foundationCardInstanceId: "divine-wielder",
      },
      null,
    ];

    const projected = projectPlayerCharacterRecord(record, "en", definitions);
    expect(projected.character.spellcastSources?.map((source) => source.value)).toEqual([
      2,
      2,
    ]);
    expect(projected.character.recommendedSpellcastSourceId).toBeUndefined();
  });

  it("does not expose a Foundation source from a rules-invalid Multiclass", () => {
    const record = createTestPlayerCharacterRecord(2);
    record.cards.push(
      createCharacterCardInstance({
        id: "seraph",
        definitionId: "class.seraph",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "divine-wielder",
        definitionId: "subclass.seraph.divine-wielder.foundation",
        location: { kind: "always" },
      }),
    );
    record.progression.levels[0].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "seraph",
        domain: "Valor",
        foundationCardInstanceId: "divine-wielder",
      },
      null,
    ];

    const projected = projectPlayerCharacterRecord(record, "en", definitions);
    expect(projected.character.spellcastTraits).toEqual(["instinct"]);
  });

  it("returns an accessible missing-context reason only for a dependent Spellcast action", () => {
    const partial = projectPlayerCharacterRecord(
      createEmptyPlayerCharacterRecord({}),
      "en",
    );
    const familiar = createCharacterCardInstance({
      id: "natural-familiar",
      definitionId: "domain.sage.natural-familiar",
      location: { kind: "domain", zone: "loadout" },
    });

    expect(
      getCardActionAvailability({
        character: partial.character,
        cards: [familiar],
        sourceInstanceId: familiar.id,
        featureId: "main",
        actionId: "spellcast-roll",
      }),
    ).toEqual({
      available: false,
      reason: "missing-character-context",
    });
    expect(
      getCardActionAvailability({
        character: partial.character,
        cards: [familiar],
        sourceInstanceId: familiar.id,
        featureId: "main",
        actionId: "mark-stress",
      }),
    ).toEqual({ available: true });
  });

  it("names the reason when a class without a Spellcast trait holds a Spell", () => {
    const partial = projectPlayerCharacterRecord(
      createEmptyPlayerCharacterRecord({}),
      "en",
    );
    const cards = [
      createCharacterCardInstance({
        id: "foundation",
        definitionId: "subclass.warrior.call-of-the-slayer.foundation",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "natural-familiar",
        definitionId: "domain.sage.natural-familiar",
        location: { kind: "domain", zone: "loadout" },
      }),
    ];
    const availability = (actionId: string) =>
      getCardActionAvailability({
        character: partial.character,
        cards,
        sourceInstanceId: "natural-familiar",
        featureId: "main",
        actionId,
      });
    expect(availability("spellcast-roll")).toMatchObject({
      available: false,
      reason: "no-spellcast-trait",
    });
    // The rest of the card is not blocked.
    expect(availability("mark-stress")).toEqual({ available: true });
  });
});
