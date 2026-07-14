import { describe, expect, it } from "vitest";
import {
  applyClassEquipmentPreset,
  applyClassTraitPreset,
  clearInitialDomainCard,
  clearMulticlassSubchoice,
  clearProgressionDomainCard,
  selectClassItem,
  selectCommunity,
  selectFoundation,
  selectInitialDomainCard,
  selectMixedAncestry,
  selectMulticlassClass,
  selectMulticlassDomain,
  selectMulticlassFoundation,
  confirmPrimaryClassChange,
  selectPrimaryClass,
  selectProgressionDomainCard,
  selectSubclassAdvancement,
  selectSingleAncestry,
  setCharacterLevel,
  setInitialExperience,
  setInitialTraits,
  setProgressionAdvancement,
  removeStartingSupply,
  setGoldBalance,
  setSpellCarrier,
  selectStartingPotion,
  selectStartingEquipment,
  startMulticlassAdvancement,
} from "@/lib/player-character-builder";
import {
  assessPlayerCharacter,
  createEmptyPlayerCharacterRecord,
  validatePlayerCharacterRecord,
} from "@/lib/player-character-record";
import { equipmentDefinitions } from "@/lib/equipment-catalog";

function bardRecord() {
  let record = createEmptyPlayerCharacterRecord({});
  record = selectPrimaryClass(record, "class.bard");
  return selectFoundation(record, "subclass.bard.troubadour.foundation");
}

describe("initial Player Character Builder commands", () => {
  it("creates canonical always-active selections and reuses the same definition", () => {
    let record = bardRecord();
    record = selectSingleAncestry(record, "ancestry.clank");
    record = selectCommunity(record, "community.highborne");
    const classId = record.creation.classCardInstanceId;
    const foundationId = record.creation.foundationCardInstanceId;

    const unchangedClass = selectPrimaryClass(record, "class.bard");
    const unchangedFoundation = selectFoundation(
      unchangedClass,
      "subclass.bard.troubadour.foundation",
    );

    expect(unchangedFoundation.creation.classCardInstanceId).toBe(classId);
    expect(unchangedFoundation.creation.foundationCardInstanceId).toBe(
      foundationId,
    );
    expect(
      unchangedFoundation.cards
        .filter((card) => card.location.kind === "always")
        .every((card) => card.location.kind === "always"),
    ).toBe(true);
  });

  it("clears the initial Subclass when the primary Class changes", () => {
    const bard = bardRecord();
    const foundationId = bard.creation.foundationCardInstanceId;

    expect(() => selectPrimaryClass(bard, "class.druid")).toThrow(
      "class-change-requires-confirmation",
    );
    const druid = confirmPrimaryClassChange(bard, "class.druid");

    expect(druid.creation.foundationCardInstanceId).toBeNull();
    expect(druid.cards.some((card) => card.id === foundationId)).toBe(false);
    expect(
      druid.cards.find(
        (card) => card.id === druid.creation.classCardInstanceId,
      )?.definitionId,
    ).toBe("class.druid");
  });

  it("replaces one initial Foundation without touching unrelated choices", () => {
    const troubadour = bardRecord();
    const oldFoundationId = troubadour.creation.foundationCardInstanceId;
    const classInstanceId = troubadour.creation.classCardInstanceId;

    const wordsmith = selectFoundation(
      troubadour,
      "subclass.bard.wordsmith.foundation",
    );

    expect(wordsmith.creation.classCardInstanceId).toBe(classInstanceId);
    expect(wordsmith.creation.foundationCardInstanceId).not.toBe(
      oldFoundationId,
    );
    expect(wordsmith.cards.some((card) => card.id === oldFoundationId)).toBe(
      false,
    );
    expect(
      wordsmith.cards.find(
        (card) => card.id === wordsmith.creation.foundationCardInstanceId,
      )?.definitionId,
    ).toBe("subclass.bard.wordsmith.foundation");
  });

  it("applies the exact Ranger recommendation and resets Traits on a confirmed Class change", () => {
    let record = createEmptyPlayerCharacterRecord({});
    record = selectPrimaryClass(record, "class.ranger");
    const equipmentBefore = structuredClone(record.creation.equipment);
    record = applyClassTraitPreset(record, "class.ranger");

    expect(record.creation.traits).toEqual({
      agility: 2,
      strength: 0,
      finesse: 1,
      instinct: 1,
      presence: -1,
      knowledge: 0,
    });
    expect(record.creation.equipment).toEqual(equipmentBefore);

    const wizard = confirmPrimaryClassChange(record, "class.wizard");
    expect(Object.values(wizard.creation.traits)).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it("persists partial and custom initial Trait objects atomically", () => {
    const record = bardRecord();
    const partial = setInitialTraits(record, {
      agility: 2,
      strength: null,
      finesse: null,
      instinct: null,
      presence: null,
      knowledge: null,
    });
    const custom = setInitialTraits(partial, {
      agility: -1,
      strength: 2,
      finesse: 1,
      instinct: 0,
      presence: 1,
      knowledge: 0,
    });

    expect(partial.creation.traits.agility).toBe(2);
    expect(partial.creation.traits.strength).toBeNull();
    expect(custom.creation.traits).toEqual({
      agility: -1,
      strength: 2,
      finesse: 1,
      instinct: 0,
      presence: 1,
      knowledge: 0,
    });
    expect(record.creation.traits).not.toEqual(custom.creation.traits);
  });

  it("applies correctable Trait, Equipment, potion, and Class Item choices", () => {
    let record = bardRecord();
    record = applyClassTraitPreset(record, "class.bard");
    record = applyClassEquipmentPreset(record, "class.bard");
    record = selectClassItem(record, "class-item.bard.romance-novel");

    expect(Object.values(record.creation.traits).sort((a, b) => a! - b!)).toEqual(
      [-1, 0, 0, 1, 1, 2],
    );
    expect(record.creation.equipment).toMatchObject({
      primaryWeaponId: expect.any(String),
      secondaryWeaponId: expect.any(String),
      armorId: expect.any(String),
      classItemOptionId: "class-item.bard.romance-novel",
    });
    expect(() => validatePlayerCharacterRecord(record)).not.toThrow();
  });

  it("keeps grants and independent choices when applying an Equipment preset", () => {
    let record = bardRecord();
    record = selectStartingPotion(record, "equipment.consumables.minor-stamina-potion");
    record = selectClassItem(record, "class-item.bard.romance-novel");
    record = setSpellCarrier(record, "A travel songbook");
    record = removeStartingSupply(record, "starting-supply.torch");
    record = setGoldBalance(record, "handfuls", 0);
    const preset = applyClassEquipmentPreset(record, "class.bard");
    expect(preset.creation.equipment.potionDefinitionId).toBe(record.creation.equipment.potionDefinitionId);
    expect(preset.creation.equipment.classItemOptionId).toBe(record.creation.equipment.classItemOptionId);
    expect(preset.creation.spellCarrier).toBe("A travel songbook");
    expect(preset.startingSupplyIds).not.toContain("starting-supply.torch");
    expect(preset.gold.handfuls).toBe(0);
  });

  it("keeps a secondary owned but unequipped behind a two-handed primary", () => {
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.ranger");
    record = applyClassEquipmentPreset(record, "class.ranger");
    record = selectStartingEquipment(record, "secondaryWeaponId", "equipment.secondary-weapons.grappler");
    const secondaryId = record.creation.equipment.secondaryWeaponId;
    expect(record.equipment.find((item) => item.id === secondaryId)?.equippedSlot).toBeNull();
    expect(record.equipment.find((item) => item.id === record.creation.equipment.primaryWeaponId)?.equippedSlot).toBe("primary");
    expect(() => validatePlayerCharacterRecord(record)).not.toThrow();

    record = selectStartingEquipment(record, "primaryWeaponId", "equipment.physical-weapons.rapier");
    expect(record.equipment.find((item) => item.id === secondaryId)?.equippedSlot).toBeNull();
    record = selectStartingEquipment(record, "primaryWeaponId", "equipment.physical-weapons.shortbow");
    expect(record.equipment.find((item) => item.id === secondaryId)?.equippedSlot).toBeNull();
  });

  it("clears the previous Class Item on a confirmed Class change", () => {
    const selected = selectClassItem(bardRecord(), "class-item.bard.romance-novel");
    const changed = confirmPrimaryClassChange(selected, "class.ranger");
    expect(changed.creation.equipment.classItemOptionId).toBeNull();
  });

  it("flags a magic-damage weapon until a Spellcast Foundation is selected", () => {
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.wizard");
    record = applyClassEquipmentPreset(record, "class.wizard");
    expect(assessPlayerCharacter(record, { equipment: equipmentDefinitions }).nodes.some((node) => node.reason === "missing-spellcast-source")).toBe(true);
    record = selectFoundation(record, "subclass.wizard.school-of-knowledge.foundation");
    expect(assessPlayerCharacter(record, { equipment: equipmentDefinitions }).nodes.some((node) => node.reason === "missing-spellcast-source")).toBe(false);
  });

  it("lowers the Level without confirmation and restores hidden choices", () => {
    const record = setCharacterLevel(bardRecord(), 6);
    record.progression.levels[3].advancements[0] = {
      kind: "hitPoints",
      sourceTier: 3,
    };

    const lower = setCharacterLevel(record, 3);
    const restored = setCharacterLevel(lower, 6);

    expect(lower.progression.levels.map((entry) => entry.level)).toEqual([2, 3]);
    expect(lower.dormantProgression.levels.map((entry) => entry.level)).toEqual([
      4, 5, 6,
    ]);
    expect(restored.progression.levels.map((entry) => entry.level)).toEqual([
      2, 3, 4, 5, 6,
    ]);
    expect(restored.progression.levels[3].advancements[0]).toEqual({
      kind: "hitPoints",
      sourceTier: 3,
    });
    expect(restored.dormantProgression.levels).toEqual([]);
  });

  it("composes and corrects Mixed Ancestry through one stable instance", () => {
    let record = bardRecord();
    record = selectSingleAncestry(record, "ancestry.giant");
    const ancestryId = record.creation.ancestry?.cardInstanceId;

    record = selectMixedAncestry(record, {
      topDefinitionId: "ancestry.giant",
      bottomDefinitionId: "ancestry.halfling",
      name: "Giantfoot",
    });
    expect(record.creation.ancestry).toEqual({
      kind: "mixed",
      cardInstanceId: ancestryId,
    });
    expect(record.cards.find((card) => card.id === ancestryId)?.composition)
      .toMatchObject({
        name: "Giantfoot",
        top: { featureId: "endurance" },
        bottom: { featureId: "internal-compass" },
      });

    const prior = structuredClone(record);
    expect(() =>
      selectMixedAncestry(record, {
        topDefinitionId: "ancestry.giant",
        bottomDefinitionId: "ancestry.giant",
      }),
    ).toThrow();
    expect(record).toEqual(prior);
  });

  it("preserves unchanged Mixed feature state and removes state owned by a replaced source", () => {
    let record = selectMixedAncestry(bardRecord(), {
      topDefinitionId: "ancestry.giant",
      bottomDefinitionId: "ancestry.goblin",
    });
    const instanceId = record.creation.ancestry?.cardInstanceId;
    record = {
      ...record,
      cards: record.cards.map((card) =>
        card.id === instanceId
          ? {
              ...card,
              states: {
                ...card.states,
                "danger-sense.danger-sense-use": {
                  kind: "usage",
                  used: 1,
                },
              },
            }
          : card,
      ),
    };

    const corrected = selectMixedAncestry(record, {
      topDefinitionId: "ancestry.giant",
      bottomDefinitionId: "ancestry.halfling",
    });
    const ancestry = corrected.cards.find((card) => card.id === instanceId);

    expect(ancestry?.id).toBe(instanceId);
    expect(ancestry?.composition?.top).toEqual({
      definitionId: "ancestry.giant",
      featureId: "endurance",
    });
    expect(ancestry?.states).not.toHaveProperty(
      "danger-sense.danger-sense-use",
    );
  });

  it("enforces exact Advancement costs and Tier limits at confirmation", () => {
    let record = setCharacterLevel(bardRecord(), 5);
    record = setProgressionAdvancement(record, 5, 0, {
      kind: "proficiency",
      sourceTier: 3,
    });

    expect(() =>
      setProgressionAdvancement(record, 5, 1, {
        kind: "hitPoints",
        sourceTier: 3,
      }),
    ).toThrow("advancement-slot-cost-exceeded");
    expect(
      record.progression.levels.find((entry) => entry.level === 5)
        ?.advancements,
    ).toEqual([{ kind: "proficiency", sourceTier: 3 }, null]);
  });

  it("rejects Domain Cards above their acquisition Level", () => {
    const record = setCharacterLevel(bardRecord(), 3);

    expect(() =>
      selectProgressionDomainCard(record, {
        level: 3,
        definitionId: "domain.grace.never-upstaged",
      }),
    ).toThrow("domain-card-ineligible-at-acquisition-level");
    expect(
      record.progression.levels.find((entry) => entry.level === 3)
        ?.domainCardInstanceId,
    ).toBeNull();
  });

  it("offers Specialization before Mastery even when correcting Tier 4", () => {
    let record = setCharacterLevel(bardRecord(), 8);

    expect(() =>
      selectSubclassAdvancement(record, {
        level: 8,
        slot: 0,
        sourceTier: 4,
        definitionId: "subclass.bard.troubadour.mastery",
      }),
    ).toThrow("invalid-subclass-upgrade");

    record = selectSubclassAdvancement(record, {
      level: 8,
      slot: 0,
      sourceTier: 4,
      definitionId: "subclass.bard.troubadour.specialization",
    });
    expect(
      record.cards.some(
        (card) =>
          card.definitionId ===
          "subclass.bard.troubadour.specialization",
      ),
    ).toBe(true);
  });

  it("authors and corrects Multiclass subchoices while reusing unchanged instances", () => {
    let record = setCharacterLevel(bardRecord(), 5);
    record = startMulticlassAdvancement(record, {
      level: 5,
      slot: 0,
      sourceTier: 3,
    });
    record = selectMulticlassClass(record, {
      level: 5,
      slot: 0,
      sourceTier: 3,
      definitionId: "class.seraph",
    });
    const selectionAfterClass = record.progression.levels[3].advancements[0];
    const classInstanceId =
      selectionAfterClass?.kind === "multiclass"
        ? selectionAfterClass.classCardInstanceId
        : null;
    const unchanged = selectMulticlassClass(record, {
      level: 5,
      slot: 0,
      sourceTier: 3,
      definitionId: "class.seraph",
    });
    expect(
      unchanged.progression.levels[3].advancements[0],
    ).toMatchObject({ classCardInstanceId: classInstanceId });

    record = selectMulticlassDomain(unchanged, {
      level: 5,
      slot: 0,
      sourceTier: 3,
      domain: "Valor",
    });
    record = selectMulticlassFoundation(record, {
      level: 5,
      slot: 0,
      sourceTier: 3,
      definitionId: "subclass.seraph.divine-wielder.foundation",
    });
    expect(record.progression.levels[3].advancements[0]).toMatchObject({
      kind: "multiclass",
      sourceTier: 3,
      domain: "Valor",
      classCardInstanceId: classInstanceId,
      foundationCardInstanceId: expect.any(String),
    });

    const corrected = clearMulticlassSubchoice(record, {
      level: 5,
      slot: 0,
      sourceTier: 3,
      field: "class",
    });
    expect(corrected.progression.levels[3].advancements[0]).toMatchObject({
      classCardInstanceId: null,
      domain: "Valor",
      foundationCardInstanceId: expect.any(String),
    });
    expect(
      corrected.cards.some((card) => card.id === classInstanceId),
    ).toBe(false);
  });

  it("preserves progression Domain identity, supports free placement, and requires an atomic full-Loadout exchange", () => {
    let record = setCharacterLevel(bardRecord(), 5);
    record = selectInitialDomainCard(
      record,
      0,
      "domain.grace.deft-deceiver",
    );
    record = selectInitialDomainCard(record, 1, "domain.grace.enrapture");
    record = selectProgressionDomainCard(record, {
      level: 2,
      definitionId: "domain.grace.tell-no-lies",
      destination: "loadout",
    });
    record = selectProgressionDomainCard(record, {
      level: 3,
      definitionId: "domain.grace.invisibility",
      destination: "loadout",
    });
    record = selectProgressionDomainCard(record, {
      level: 4,
      definitionId: "domain.grace.soothing-speech",
      destination: "loadout",
    });
    const levelTwoId = record.progression.levels[0].domainCardInstanceId!;
    expect(
      selectProgressionDomainCard(record, {
        level: 2,
        definitionId: "domain.grace.tell-no-lies",
        destination: "vault",
      }).progression.levels[0].domainCardInstanceId,
    ).toBe(levelTwoId);

    const before = structuredClone(record);
    expect(() =>
      selectProgressionDomainCard(record, {
        level: 5,
        definitionId: "domain.grace.thought-delver",
        destination: "loadout",
      }),
    ).toThrow("loadout-exchange-required");
    expect(record).toEqual(before);

    const outgoing = record.cards.find(
      (card) =>
        card.location.kind === "domain" &&
        card.location.zone === "loadout" &&
        card.id !== levelTwoId,
    )!;
    record = selectProgressionDomainCard(record, {
      level: 5,
      definitionId: "domain.grace.thought-delver",
      destination: "loadout",
      outgoingInstanceId: outgoing.id,
    });
    expect(
      record.cards.find((card) => card.id === outgoing.id)?.location,
    ).toEqual({ kind: "domain", zone: "vault" });
    expect(
      record.cards.find(
        (card) => card.id === record.progression.levels[3].domainCardInstanceId,
      )?.location,
    ).toEqual({ kind: "domain", zone: "loadout" });
    expect(record.marked.stress).toBe(before.marked.stress);
    expect(record.marked.hope).toBe(before.marked.hope);
  });

  it("replaces or clears a progression slot without deleting an instance referenced by a later Level", () => {
    let record = setCharacterLevel(bardRecord(), 3);
    record = selectProgressionDomainCard(record, {
      level: 2,
      definitionId: "domain.grace.tell-no-lies",
    });
    const sharedId = record.progression.levels[0].domainCardInstanceId!;
    record.progression.levels[1].domainCardInstanceId = sharedId;

    record = selectProgressionDomainCard(record, {
      level: 2,
      definitionId: "domain.grace.troublemaker",
    });
    const replacementId = record.progression.levels[0].domainCardInstanceId!;
    expect(replacementId).not.toBe(sharedId);
    expect(record.progression.levels[1].domainCardInstanceId).toBe(sharedId);
    expect(record.cards.some((card) => card.id === sharedId)).toBe(true);

    record = clearProgressionDomainCard(record, 2);
    expect(record.progression.levels[0].domainCardInstanceId).toBeNull();
    expect(record.progression.levels[1].domainCardInstanceId).toBe(sharedId);
    expect(record.cards.some((card) => card.id === sharedId)).toBe(true);
    expect(record.cards.some((card) => card.id === replacementId)).toBe(false);
  });

  it("creates, updates, clears, and preserves later-referenced Experiences", () => {
    let record = setCharacterLevel(bardRecord(), 2);
    record = setInitialExperience(record, 0, "Courtly Intrigue");
    const id = record.creation.experienceIds[0]!;
    record.progression.levels[0].tierExperienceId = id;
    record = setInitialExperience(record, 0, "Courtly Secrets");

    expect(record.creation.experienceIds[0]).toBe(id);
    expect(record.experiences.find((entry) => entry.id === id)).toMatchObject({
      name: "Courtly Secrets",
      modifier: 2,
    });

    record = setInitialExperience(record, 0, "");
    expect(record.creation.experienceIds[0]).toBeNull();
    expect(record.experiences.some((entry) => entry.id === id)).toBe(true);
  });

  it("allows two distinct Level 1 cards from one Domain and rejects duplicates", () => {
    let record = bardRecord();
    record = selectInitialDomainCard(record, 0, "domain.grace.deft-deceiver");
    record = selectInitialDomainCard(record, 1, "domain.grace.enrapture");

    expect(record.creation.domainCardInstanceIds.every(Boolean)).toBe(true);
    expect(() =>
      selectInitialDomainCard(record, 1, "domain.grace.deft-deceiver"),
    ).toThrow("duplicate-initial-domain-card");
  });

  it("reuses, corrects, and preserves legal placement without charging Recall", () => {
    let record = bardRecord();
    record = selectInitialDomainCard(record, 0, "domain.grace.deft-deceiver");
    const firstId = record.creation.domainCardInstanceIds[0]!;
    expect(
      selectInitialDomainCard(record, 0, "domain.grace.deft-deceiver")
        .creation.domainCardInstanceIds[0],
    ).toBe(firstId);

    record.cards = record.cards.map((card) =>
      card.id === firstId
        ? { ...card, location: { kind: "domain", zone: "vault" } }
        : card,
    );
    record = selectInitialDomainCard(record, 0, "domain.grace.enrapture");
    const replacement = record.cards.find(
      (card) => card.id === record.creation.domainCardInstanceIds[0],
    );
    expect(replacement?.location).toEqual({ kind: "domain", zone: "vault" });
    expect(record.marked.hope).toBe(2);
  });

  it("keeps a replaced initial Domain instance when later progression references it", () => {
    let record = setCharacterLevel(bardRecord(), 2);
    record = selectInitialDomainCard(record, 0, "domain.grace.deft-deceiver");
    const originalId = record.creation.domainCardInstanceIds[0]!;
    record.progression.levels[0].domainCardInstanceId = originalId;

    record = selectInitialDomainCard(record, 0, "domain.grace.enrapture");
    expect(record.cards.some((card) => card.id === originalId)).toBe(true);

    record = clearInitialDomainCard(record, 0);
    expect(record.cards.some((card) => card.id === originalId)).toBe(true);
  });
});
