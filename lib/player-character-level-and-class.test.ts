import { describe, expect, it } from "vitest";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import {
  applyClassEquipmentPreset,
  applyClassTraitPreset,
  confirmPrimaryClassChange,
  placeProgressionDomainCard,
  previewPrimaryClassChange,
  selectClassItem,
  selectCommunity,
  selectFoundation,
  selectInitialDomainCard,
  selectPrimaryClass,
  selectProgressionDomainCard,
  selectSingleAncestry,
  selectStartingPotion,
  setCharacterLevel,
  setDescriptionDetail,
  setInitialExperience,
  setNarrativePromptResponse,
  setProgressionAdvancement,
  setTierExperience,
  updateCharacterIdentity,
  updateCharacterNarrative,
} from "@/lib/player-character-builder";
import {
  createEmptyPlayerCharacterRecord,
  migratePlayerCharacterRecord,
  parsePlayerCharacterRecord,
  projectPlayerCharacterRecord,
  serializePlayerCharacterRecord,
  validatePlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import { createRangerCompanion } from "@/lib/ranger-companion";

const context = { equipment: equipmentDefinitions };

function bard(level = 1): PlayerCharacterRecord {
  let record = createEmptyPlayerCharacterRecord({ name: "Levels" });
  record = selectPrimaryClass(record, "class.bard");
  record = selectFoundation(record, "subclass.bard.troubadour.foundation");
  record = setInitialExperience(record, 0, "Storyteller");
  record = setInitialExperience(record, 1, "Runaway");
  return setCharacterLevel(record, level);
}

const loadoutIds = (record: PlayerCharacterRecord) =>
  record.cards
    .filter(
      (card) =>
        card.location.kind === "domain" && card.location.zone === "loadout",
    )
    .map((card) => card.id);

describe("free Level changes", () => {
  it("round-trips a populated build through Level 1 without loss", () => {
    let record = bard(5);
    record = setTierExperience(record, 2, "Court Gossip");
    record = selectProgressionDomainCard(record, {
      level: 3,
      definitionId: "domain.grace.invisibility",
      destination: "loadout",
    });
    record = setProgressionAdvancement(record, 5, 0, {
      kind: "hitPoints",
      sourceTier: 3,
    });

    const lowered = setCharacterLevel(record, 1);

    expect(lowered.level).toBe(1);
    expect(lowered.progression.levels).toEqual([]);
    expect(lowered.dormantProgression.levels.map((entry) => entry.level)).toEqual(
      [2, 3, 4, 5],
    );
    expect(lowered.experiences.map((entry) => entry.name)).toEqual([
      "Storyteller",
      "Runaway",
    ]);
    expect(lowered.dormantProgression.experiences.map((entry) => entry.name)).toEqual(
      ["Court Gossip"],
    );
    expect(lowered.cards.some((card) => card.location.kind === "domain")).toBe(
      false,
    );
    expect(lowered.dormantProgression.cards).toHaveLength(1);
    expect(setCharacterLevel(lowered, 5)).toEqual(record);
  });

  it("keeps hidden Levels inert for projection and assessment", () => {
    let record = bard(5);
    record = setProgressionAdvancement(record, 5, 0, {
      kind: "hitPoints",
      sourceTier: 3,
    });
    record = selectProgressionDomainCard(record, {
      level: 4,
      definitionId: "domain.grace.invisibility",
      destination: "loadout",
    });
    const lowered = setCharacterLevel(record, 3);
    const withoutHidden: PlayerCharacterRecord = {
      ...lowered,
      dormantProgression: {
        levels: [],
        cards: [],
        experiences: [],
        companionTraining: [],
        companionExperiences: [],
        domainGrants: [],
      },
    };

    const hidden = projectPlayerCharacterRecord(lowered, "en", context);
    const plain = projectPlayerCharacterRecord(withoutHidden, "en", context);
    expect(hidden.character).toEqual(plain.character);
    expect(hidden.cards).toEqual(plain.cards);
    expect(hidden.assessment).toEqual(plain.assessment);
    expect(
      parsePlayerCharacterRecord(serializePlayerCharacterRecord(lowered)),
    ).toEqual(lowered);
  });

  it("restores only the hidden Levels up to the new Level", () => {
    const record = setCharacterLevel(bard(10), 4);
    const partial = setCharacterLevel(record, 6);

    expect(partial.progression.levels.map((entry) => entry.level)).toEqual([
      2, 3, 4, 5, 6,
    ]);
    expect(partial.dormantProgression.levels.map((entry) => entry.level)).toEqual(
      [7, 8, 9, 10],
    );
  });

  it("keeps a shared Experience active and clears a dangling reference on restore", () => {
    let record = bard(3);
    const [first, second] = record.creation.experienceIds;
    record = setProgressionAdvancement(record, 3, 0, {
      kind: "experiences",
      sourceTier: 2,
      experienceIds: [first, second],
    });

    let lowered = setCharacterLevel(record, 2);
    expect(lowered.experiences.map((entry) => entry.id)).toEqual([first, second]);
    expect(lowered.dormantProgression.experiences).toEqual([]);

    lowered = setInitialExperience(lowered, 0, "");
    const restored = setCharacterLevel(lowered, 3);

    expect(restored.progression.levels[1].advancements[0]).toEqual({
      kind: "experiences",
      sourceTier: 2,
      experienceIds: [null, second],
    });
  });

  it("sends a restored Loadout card to the Vault when the Loadout is full", () => {
    let record = bard(5);
    record = selectInitialDomainCard(record, 0, "domain.grace.deft-deceiver");
    record = selectInitialDomainCard(record, 1, "domain.grace.enrapture");
    record = selectProgressionDomainCard(record, {
      level: 2,
      definitionId: "domain.grace.tell-no-lies",
      destination: "loadout",
    });
    record = selectProgressionDomainCard(record, {
      level: 3,
      definitionId: "domain.grace.invisibility",
      destination: "vault",
    });
    record = selectProgressionDomainCard(record, {
      level: 4,
      definitionId: "domain.grace.soothing-speech",
      destination: "loadout",
    });
    record = selectProgressionDomainCard(record, {
      level: 5,
      definitionId: "domain.grace.thought-delver",
      destination: "loadout",
    });
    const levelFiveId = record.progression.levels[3].domainCardInstanceId!;

    let lowered = setCharacterLevel(record, 3);
    lowered = placeProgressionDomainCard(lowered, {
      instanceId: lowered.progression.levels[1].domainCardInstanceId!,
      destination: "loadout",
    });
    const activeBefore = loadoutIds(lowered);
    expect(activeBefore).toHaveLength(4);

    const restored = setCharacterLevel(lowered, 5);

    expect(loadoutIds(restored)).toHaveLength(5);
    expect(loadoutIds(restored)).toEqual(expect.arrayContaining(activeBefore));
    expect(
      restored.cards.find((card) => card.id === levelFiveId)?.location,
    ).toEqual({ kind: "domain", zone: "vault" });
  });

  it("clamps marks to the lower Level's capacity", () => {
    let record = bard(2);
    record = setProgressionAdvancement(record, 2, 0, {
      kind: "hitPoints",
      sourceTier: 2,
    });
    const capacity = (candidate: PlayerCharacterRecord) =>
      projectPlayerCharacterRecord(candidate, "en", context).projectedStats
        .maxHp;
    const raised = capacity(record);
    if (!raised.available) throw new Error("expected resolved Hit Points");
    record = validatePlayerCharacterRecord({
      ...record,
      marked: { ...record.marked, hp: raised.value },
    });

    const lowered = setCharacterLevel(record, 1);
    const base = capacity(lowered);
    if (!base.available) throw new Error("expected resolved Hit Points");

    expect(base.value).toBe(raised.value - 1);
    expect(lowered.marked.hp).toBe(base.value);
  });

  it("saves Companion training that no longer fits and restores it", () => {
    let record = createEmptyPlayerCharacterRecord({});
    record = selectPrimaryClass(record, "class.ranger");
    record = selectFoundation(record, "subclass.ranger.beastbound.foundation");
    record = setCharacterLevel(record, 3);
    record = validatePlayerCharacterRecord({
      ...record,
      companion: {
        ...(record.companion ?? createRangerCompanion()),
        training: [{ optionId: "resilient" }, { optionId: "aware" }],
        markedStress: 4,
        available: false,
      },
    });

    const lowered = setCharacterLevel(record, 1);
    expect(lowered.companion?.training).toEqual([]);
    expect(lowered.companion?.markedStress).toBe(3);
    expect(lowered.dormantProgression.companionTraining).toEqual([
      { optionId: "resilient" },
      { optionId: "aware" },
    ]);

    const restored = setCharacterLevel(lowered, 3);
    expect(restored.companion?.training).toEqual([
      { optionId: "resilient" },
      { optionId: "aware" },
    ]);
    expect(restored.dormantProgression.companionTraining).toEqual([]);
  });

  it("rejects a hidden Level that overlaps the active ledger", () => {
    const lowered = setCharacterLevel(bard(6), 4);
    expect(() =>
      validatePlayerCharacterRecord({
        ...lowered,
        dormantProgression: {
          ...lowered.dormantProgression,
          levels: lowered.dormantProgression.levels.map((entry) => ({
            ...entry,
            level: entry.level - 1,
          })),
        },
      }),
    ).toThrow("invalid-character-record");
  });

  it("migrates a pre-change record with an empty hidden store", () => {
    const current = bard(6);
    const legacy: Record<string, unknown> = { ...current, schemaVersion: 10 };
    delete legacy.dormantProgression;

    const { record, migrated } = migratePlayerCharacterRecord(legacy);

    expect(migrated).toBe(true);
    expect(record).toEqual(current);
  });
});

describe("confirmed Class change", () => {
  function builtRanger(): PlayerCharacterRecord {
    let record = createEmptyPlayerCharacterRecord({ name: "Dakute" });
    record = updateCharacterIdentity(record, {
      pronouns: "she/her",
      description: "Weathered.",
    });
    record = setDescriptionDetail(record, "eyes", "winter");
    record = selectPrimaryClass(record, "class.ranger");
    record = selectFoundation(record, "subclass.ranger.wayfinder.foundation");
    record = selectSingleAncestry(record, "ancestry.human");
    record = selectCommunity(record, "community.wildborne");
    record = applyClassTraitPreset(record, "class.ranger");
    record = applyClassEquipmentPreset(record, "class.ranger");
    record = selectStartingPotion(
      record,
      "equipment.consumables.minor-health-potion",
    );
    record = setInitialExperience(record, 0, "Tracker");
    record = setInitialExperience(record, 1, "Lone Wolf");
    record = selectInitialDomainCard(record, 0, "domain.bone.deft-maneuvers");
    record = updateCharacterNarrative(record, {
      background: "Freeform.",
      connections: ["Mira owes me."],
    });
    record = setNarrativePromptResponse(
      record,
      {
        kind: "background",
        sourceClassDefinitionId: "class.ranger",
        promptIndex: 0,
      },
      { answer: "A wyvern." },
    );
    record = setCharacterLevel(record, 6);
    record = setTierExperience(record, 2, "Pathfinder");
    record = setProgressionAdvancement(record, 5, 0, {
      kind: "hitPoints",
      sourceTier: 3,
    });
    record = validatePlayerCharacterRecord({
      ...record,
      marked: { hp: 2, stress: 1, hope: 5, armorSlots: 1 },
    });
    return setCharacterLevel(record, 4);
  }

  it("applies the first Class and a loss-free change without a reset", () => {
    const empty = createEmptyPlayerCharacterRecord({});
    expect(previewPrimaryClassChange(empty, "class.ranger").requiresReset).toBe(
      false,
    );
    const ranger = selectPrimaryClass(empty, "class.ranger");
    expect(previewPrimaryClassChange(ranger, "class.wizard").requiresReset).toBe(
      false,
    );
    expect(previewPrimaryClassChange(ranger, "class.ranger").requiresReset).toBe(
      false,
    );
    expect(() => selectPrimaryClass(ranger, "class.wizard")).not.toThrow();
  });

  it("reports what a lossy change would reset and refuses it unconfirmed", () => {
    const record = builtRanger();
    expect(previewPrimaryClassChange(record, "class.wizard")).toEqual({
      classDefinitionId: "class.wizard",
      requiresReset: true,
      affected: {
        level: true,
        subclass: true,
        traits: true,
        equipment: true,
        domainCards: true,
        narrative: true,
      },
    });
    const before = structuredClone(record);
    expect(() => selectPrimaryClass(record, "class.wizard")).toThrow(
      "class-change-requires-confirmation",
    );
    expect(record).toEqual(before);
  });

  it("resets Class-bound choices and keeps identity and heritage", () => {
    const record = builtRanger();
    const wizard = confirmPrimaryClassChange(record, "class.wizard");

    expect(wizard.level).toBe(1);
    expect(wizard.progression.levels).toEqual([]);
    expect(wizard.dormantProgression).toEqual({
      levels: [],
      cards: [],
      experiences: [],
      companionTraining: [],
      companionExperiences: [],
      domainGrants: [],
    });
    expect(wizard.creation.foundationCardInstanceId).toBeNull();
    expect(Object.values(wizard.creation.traits).every((value) => value === null)).toBe(true);
    expect(wizard.creation.equipment).toEqual({
      primaryWeaponId: null,
      secondaryWeaponId: null,
      armorId: null,
      potionDefinitionId: "equipment.consumables.minor-health-potion",
      classItemOptionId: null,
    });
    expect(wizard.equipment).toEqual([]);
    expect(wizard.creation.domainCardInstanceIds).toEqual([null, null]);
    expect(wizard.cards.map((card) => card.definitionId).sort()).toEqual([
      "ancestry.human",
      "class.wizard",
      "community.wildborne",
    ]);
    expect(wizard.experiences.map((entry) => entry.name)).toEqual([
      "Tracker",
      "Lone Wolf",
    ]);
    expect(wizard.marked).toEqual({ hp: 0, stress: 0, hope: 2, armorSlots: 0 });

    expect(wizard.identity).toEqual(record.identity);
    expect(wizard.creation.ancestry).toEqual(record.creation.ancestry);
    expect(wizard.creation.experienceIds).toEqual(record.creation.experienceIds);
    expect(wizard.creation.background).toBe("");
    expect(wizard.creation.connections).toEqual([]);
    expect(wizard.creation.promptResponses).toEqual([]);
    expect(wizard.gold).toEqual(record.gold);
    expect(wizard.startingSupplyIds).toEqual(record.startingSupplyIds);
    expect(() => validatePlayerCharacterRecord(wizard, context)).not.toThrow();
  });

  it("requires confirmation when only Background or Connections were written", () => {
    const ranger = selectPrimaryClass(
      createEmptyPlayerCharacterRecord({}),
      "class.ranger",
    );
    const answered = setNarrativePromptResponse(
      ranger,
      {
        kind: "connection",
        sourceClassDefinitionId: "class.ranger",
        promptIndex: 1,
      },
      { answer: "Archery." },
    );
    const freeform = updateCharacterNarrative(ranger, { background: "Note." });

    for (const record of [answered, freeform]) {
      expect(previewPrimaryClassChange(record, "class.wizard")).toMatchObject({
        requiresReset: true,
        affected: { narrative: true, level: false, traits: false },
      });
      expect(() => selectPrimaryClass(record, "class.wizard")).toThrow(
        "class-change-requires-confirmation",
      );
    }
    const described = updateCharacterIdentity(ranger, { description: "Tall." });
    expect(
      previewPrimaryClassChange(described, "class.wizard").requiresReset,
    ).toBe(false);
  });

  it("clears a previous Class Item and rejects an unknown Class", () => {
    let record = selectPrimaryClass(
      createEmptyPlayerCharacterRecord({}),
      "class.bard",
    );
    record = selectClassItem(record, "class-item.bard.romance-novel");
    expect(
      confirmPrimaryClassChange(record, "class.ranger").creation.equipment
        .classItemOptionId,
    ).toBeNull();
    expect(() => confirmPrimaryClassChange(record, "class.nope")).toThrow(
      "invalid-class-selection",
    );
  });
});
