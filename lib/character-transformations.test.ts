import { describe, expect, it } from "vitest";
import { getCard, getCards } from "@/lib/card-catalog";
import {
  applyCardLifecycleEvent,
  countDomainCardsTowardLoadoutLimit,
  createCharacterCardInstance,
  deriveCardAttackProfiles,
  executeCardAction,
  mutateCardState,
  resolveEffectiveCardFeatures,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime";
import { assessPlayerCharacter } from "@/lib/player-character-assessment";
import { alwaysCard, character, domainCard } from "@/lib/card-runtime-test-helpers";
import {
  clearTransformation,
  returnToOriginalForm,
  selectMixedAncestry,
  selectShapeshifterFeature,
  selectSingleAncestry,
  selectTransformation,
} from "@/lib/player-character-builder/commands";
import { createEmptyPlayerCharacterRecord, migratePlayerCharacterRecord, parsePlayerCharacterRecord, projectPlayerCharacterRecord, serializePlayerCharacterRecord, validatePlayerCharacterRecord } from "@/lib/player-character-record";

describe("Heritage Transformations", () => {
  it("keeps all six cards available in every locale without occupying Domain Loadout", () => {
    for (const language of ["en", "es", "pt-br"] as const) {
      expect(getCards(language, { family: "transformation" })).toHaveLength(6);
      expect(getCard("transformation.ghost", language)?.contentLanguage).toBe(language);
    }
    expect(getCard("transformation.ghost", "es")?.englishName).toBe("Ghost");
    // A name the language keeps is not repeated as its own English name.
    expect(getCard("ancestry.katari", "es")?.content.name).toBe("Katari");
    expect(getCard("ancestry.katari", "es")?.englishName).toBeUndefined();
    expect(getCard("ancestry.dwarf", "es")?.englishName).toBe("Dwarf");
    expect(countDomainCardsTowardLoadoutLimit([alwaysCard("transformation.ghost"), domainCard("domain.bone.deft-maneuvers", "loadout")])).toBe(1);
  });

  it("selects, replaces, removes, and round-trips optional ownership", () => {
    let record = createEmptyPlayerCharacterRecord({});
    expect(record.creation.transformationCardInstanceId).toBeNull();
    record = selectTransformation(record, "transformation.ghost");
    const ghostId = record.creation.transformationCardInstanceId;
    record = selectTransformation(record, "transformation.demigod");
    expect(record.cards.some((card) => card.id === ghostId)).toBe(false);
    expect(parsePlayerCharacterRecord(serializePlayerCharacterRecord(record)).creation.transformationCardInstanceId).toBe(record.creation.transformationCardInstanceId);
    record = clearTransformation(record);
    expect(record.creation.transformationCardInstanceId).toBeNull();
    expect(record.cards.filter((card) => card.definitionId.startsWith("transformation."))).toHaveLength(0);
    expect(() => validatePlayerCharacterRecord(record)).not.toThrow();
  });

  it("upgrades a v7 record to nullable Transformation ownership without changing other selections", () => {
    const current = createEmptyPlayerCharacterRecord({});
    const oldCreation = { ...current.creation };
    delete (oldCreation as { transformationCardInstanceId?: string | null }).transformationCardInstanceId;
    const old = { ...current, schemaVersion: 7, creation: oldCreation };
    const migrated = migratePlayerCharacterRecord(old).record;
    expect(migrated.creation.transformationCardInstanceId).toBeNull();
    expect(migrated.cards).toEqual(current.cards);
    expect(migrated.creation.ancestry).toEqual(current.creation.ancestry);
  });

  it("keeps the full Ancestry in original form and gates it to one feature only while a form is assumed", () => {
    let record = selectSingleAncestry(createEmptyPlayerCharacterRecord({}), "ancestry.drakona");
    record = selectTransformation(record, "transformation.shapeshifter");
    const ancestryOf = (source: typeof record) => source.cards.find((card) => card.id === source.creation.ancestry?.cardInstanceId)!;
    expect(ancestryOf(record).shapeshifterFeature).toBeNull();
    expect(resolveEffectiveCardFeatures(ancestryOf(record))).toHaveLength(2);
    expect(assessPlayerCharacter(record).nodes.some((node) => node.id === "creation.shapeshifterFeature")).toBe(false);
    record = selectShapeshifterFeature(record, { definitionId: "ancestry.drakona", featureId: "elemental-breath" });
    expect(resolveEffectiveCardFeatures(ancestryOf(record)).map(({ feature }) => feature.id)).toEqual(["elemental-breath"]);
    expect(projectPlayerCharacterRecord(record, "en").character.features.filter((feature) => feature.source === "Drakona").map((feature) => feature.name)).toEqual(["Elemental Breath"]);
    record = returnToOriginalForm(record);
    expect(ancestryOf(record).shapeshifterFeature).toBeNull();
    expect(resolveEffectiveCardFeatures(ancestryOf(record))).toHaveLength(2);
    record = selectMixedAncestry(record, { topDefinitionId: "ancestry.drakona", bottomDefinitionId: "ancestry.dwarf" });
    expect(ancestryOf(record).shapeshifterFeature).toBeNull();
    expect(resolveEffectiveCardFeatures(ancestryOf(record)).map(({ position }) => position)).toEqual(["top", "bottom"]);
    record = selectShapeshifterFeature(record, { definitionId: "ancestry.dwarf", featureId: "increased-fortitude" });
    expect(resolveEffectiveCardFeatures(ancestryOf(record))).toHaveLength(1);
    const projected = projectPlayerCharacterRecord(record, "en");
    expect(projected.character.features.filter((feature) => feature.name === "Increased Fortitude")).toHaveLength(1);
    record = clearTransformation(record);
    expect(ancestryOf(record).shapeshifterFeature).toBeUndefined();
    expect(resolveEffectiveCardFeatures(ancestryOf(record))).toHaveLength(2);
  });
  it("lets Shapeshifter take any catalog Ancestry as a form without losing the original Heritage", () => {
    let record = selectMixedAncestry(createEmptyPlayerCharacterRecord({}), {
      topDefinitionId: "ancestry.drakona",
      bottomDefinitionId: "ancestry.dwarf",
      name: "Scaleheart",
    });
    record = selectTransformation(record, "transformation.shapeshifter");
    const original = record.creation.ancestry;
    expect(projectPlayerCharacterRecord(record, "en").character.assumedAncestry).toBeUndefined();
    record = selectShapeshifterFeature(record, {
      definitionId: "ancestry.elf",
      featureId: "celestial-trance",
    });
    expect(record.creation.ancestry).toEqual(original);
    expect(validatePlayerCharacterRecord(record)).toEqual(record);
    const projected = projectPlayerCharacterRecord(record, "en");
    expect(projected.character.ancestry).toBe("Scaleheart");
    expect(projected.character.assumedAncestry).toBe("Elf");
    expect(projected.character.features.some((feature) => feature.name === "Celestial Trance")).toBe(true);
    expect(projected.character.features.some((feature) => feature.name === "Scales" || feature.name === "Increased Fortitude")).toBe(false);
    record = clearTransformation(record);
    expect(record.creation.ancestry).toEqual(original);
    expect(projectPlayerCharacterRecord(record, "en").character.ancestry).toBe("Scaleheart");
  });
  it("keeps suspended Ancestry marks through a shape change and a rest", () => {
    let record = selectSingleAncestry(createEmptyPlayerCharacterRecord({}), "ancestry.goblin");
    record = selectTransformation(record, "transformation.shapeshifter");
    const ancestryOf = (source: typeof record) => source.cards.find((card) => card.id === source.creation.ancestry?.cardInstanceId)!;
    const key = "danger-sense.danger-sense-use";
    record = { ...record, cards: record.cards.map((card) => card.id === ancestryOf(record).id ? { ...card, states: { ...card.states, [key]: { kind: "usage" as const, used: 1 } } } : card) };
    record = selectShapeshifterFeature(record, { definitionId: "ancestry.galapa", featureId: "retract" });
    expect(ancestryOf(record).states[key]).toEqual({ kind: "usage", used: 1 });
    expect(ancestryOf(record).states["retract.retracted"]).toBeDefined();
    expect(validatePlayerCharacterRecord(record)).toEqual(record);
    const rested = applyCardLifecycleEvent(record.cards, "shortRest");
    expect(rested.find((card) => card.id === ancestryOf(record).id)!.states[key]).toEqual({ kind: "usage", used: 1 });
    record = returnToOriginalForm(record);
    expect(ancestryOf(record).states[key]).toEqual({ kind: "usage", used: 1 });
    expect(ancestryOf(record).states["retract.retracted"]).toBeUndefined();
    expect(validatePlayerCharacterRecord(record)).toEqual(record);
  });
  it("loads a record saved when a form was mandatory, without its suspended marks", () => {
    let record = selectSingleAncestry(createEmptyPlayerCharacterRecord({}), "ancestry.goblin");
    record = selectTransformation(record, "transformation.shapeshifter");
    record = selectShapeshifterFeature(record, { definitionId: "ancestry.galapa", featureId: "retract" });
    const ancestryId = record.creation.ancestry!.cardInstanceId;
    const legacy = { ...record, cards: record.cards.map((card) => card.id === ancestryId ? { ...card, states: { "retract.retracted": card.states["retract.retracted"] } } : card) };
    expect(validatePlayerCharacterRecord(legacy)).toEqual(legacy);
    const returned = returnToOriginalForm(legacy);
    expect(returned.cards.find((card) => card.id === ancestryId)!.states["danger-sense.danger-sense-use"]).toEqual({ kind: "usage", used: 0 });
    expect(validatePlayerCharacterRecord(returned)).toEqual(returned);
  });
  it("projects Demigod bonuses and Vampire Fangs from canonical sources", () => {
    const demigod = alwaysCard("transformation.demigod");
    const stats = resolvePlayerCharacterStatsWithCards(character(), [demigod]);
    // One bonus for every action and reaction roll, never one per roll kind:
    // a Spellcast attack must not count it twice.
    expect(stats.actionRolls.value).toBe(1);
    expect(stats.attackRolls.value).toBe(0);
    expect(stats.spellcastRolls.value).toBe(0);
    expect(stats.damageRolls.value).toBe(1);
    expect(resolvePlayerCharacterStatsWithCards(character(), []).damageRolls.value).toBe(0);
    const fangs = deriveCardAttackProfiles(character(), [alwaysCard("transformation.vampire")]);
    expect(fangs).toHaveLength(6);
    expect(fangs.every((profile) => profile.damage === "d6" && profile.damageType === "Physical")).toBe(true);
  });

  it("bounds Vampire Feed tokens and decrements exactly one on Long Rest", () => {
    const vampire = createCharacterCardInstance({ id: "vampire", definitionId: "transformation.vampire", location: { kind: "always" } });
    const filled = mutateCardState({ character: character(), cards: [vampire], instanceId: vampire.id, featureId: "feed", stateId: "feed-tokens", operation: "set", value: 6 });
    expect(() => mutateCardState({ character: character(), cards: filled, instanceId: vampire.id, featureId: "feed", stateId: "feed-tokens", operation: "increment" })).toThrow();
    const rested = applyCardLifecycleEvent(filled, "longRest");
    expect(rested[0].states["feed.feed-tokens"]).toEqual({ kind: "tokens", value: 5 });
    const corrected = mutateCardState({ character: character(), cards: rested, instanceId: vampire.id, featureId: "feed", stateId: "feed-tokens", operation: "decrement" });
    expect(corrected[0].states["feed.feed-tokens"]).toEqual({ kind: "tokens", value: 4 });
  });

  it("confirms Ghost and Werewolf Stress costs without inferring scene or target effects", () => {
    const ghost = createCharacterCardInstance({ id: "ghost", definitionId: "transformation.ghost", location: { kind: "always" } });
    const passage = executeCardAction({ character: character({ stress: 1 }), cards: [ghost], sourceInstanceId: ghost.id, featureId: "ephemeral", actionId: "pass-through-object" });
    expect(passage.character.marked.stress).toBe(3);
    expect(passage.cards).toEqual([ghost]);
    expect(() => executeCardAction({ character: character({ stress: 5 }), cards: [ghost], sourceInstanceId: ghost.id, featureId: "ephemeral", actionId: "pass-through-object" })).toThrow();

    const wolf = createCharacterCardInstance({ id: "wolf", definitionId: "transformation.werewolf", location: { kind: "always" } });
    const entered = executeCardAction({ character: character({ stress: 1 }), cards: [wolf], sourceInstanceId: wolf.id, featureId: "wolf-form", actionId: "enter-wolf-form" });
    expect(entered.character.marked.stress).toBe(2);
    expect(entered.cards[0].states["wolf-form.wolf-form-active"]).toEqual({ kind: "toggle", value: true });
    expect(applyCardLifecycleEvent(entered.cards, "shortRest")[0].states["wolf-form.wolf-form-active"]).toEqual({ kind: "toggle", value: false });
  });
});
