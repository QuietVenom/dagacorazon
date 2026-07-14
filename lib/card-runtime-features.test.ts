import { describe, expect, it } from "vitest";
import { getCardDefinition } from "@/lib/card-catalog";
import {
  applyCardLifecycleEvent,
  applyCardLifecycleEventWithCharacter,
  completeLongRest,
  completeShortRest,
  deriveCardAttackProfiles,
  executeCardAction,
  mutateCardState,
  resolvePlayerCharacterStatsWithCards,
  resolveWeaponAttackWithCards,
  countDomainCardsTowardLoadoutLimit,
  createCharacterCardInstance,
  createMixedAncestryCardInstance,
  deriveActiveCardModifiers,
  deriveActiveCardDamageImmunities,
  isCardResourceOperationRestricted,
  isCardPresentedAsOwnedFeature,
  recallDomainCard,
  rearrangeDomainCardsForRest,
  CardActionError,
  type CardCompletedRollResult,
  type CharacterCardInstance,
} from "@/lib/card-runtime";

import {
  alwaysCard,
  weapon,
  character,
  expectCardError,
  domainCard,
} from "@/lib/card-runtime-test-helpers";

describe("curated Ancestry and Community runtime", () => {
  it("routes composed ancestry modifiers and provenance through only the selected features", () => {
    const reach = createMixedAncestryCardInstance({
      id: "mixed-reach",
      name: "Human Giant",
      topDefinitionId: "ancestry.human",
      bottomDefinitionId: "ancestry.giant",
    });
    const sheet = character({ equipment: [weapon()] });
    const stats = resolvePlayerCharacterStatsWithCards(sheet, [reach]);
    expect(stats.maxStress.value).toBe(
      resolvePlayerCharacterStatsWithCards(sheet, []).maxStress.value + 1,
    );
    expect(stats.maxHp.value).toBe(
      resolvePlayerCharacterStatsWithCards(sheet, []).maxHp.value,
    );
    expect(resolveWeaponAttackWithCards(sheet, [reach], weapon()).item.range).toBe(
      "Very Close",
    );

    const luck = createMixedAncestryCardInstance({
      id: "mixed-luck",
      name: "Lucky Giant",
      topDefinitionId: "ancestry.halfling",
      bottomDefinitionId: "ancestry.giant",
    });
    const started = applyCardLifecycleEventWithCharacter(
      [luck],
      "sessionStart",
      character({ hope: 2 }),
    );
    expect(started.character.marked.hope).toBe(3);
  });

  it("exposes selected composed actions and rejects unselected source features", () => {
    const mixed = createMixedAncestryCardInstance({
      id: "mixed-actions",
      name: "Human Goblin",
      topDefinitionId: "ancestry.human",
      bottomDefinitionId: "ancestry.goblin",
    });
    const used = executeCardAction({
      character: character({ stress: 0 }),
      cards: [mixed],
      sourceInstanceId: mixed.id,
      featureId: "danger-sense",
      actionId: "use-danger-sense",
    });
    expect(used.character.marked.stress).toBe(1);
    expect(used.cards[0].states["danger-sense.danger-sense-use"]).toEqual({
      kind: "usage",
      used: 1,
    });
    expectCardError(
      () =>
        executeCardAction({
          character: character(),
          cards: [mixed],
          sourceInstanceId: mixed.id,
          featureId: "adaptability",
          actionId: "use-adaptability",
        }),
      "action-not-found",
    );
  });

  it("projects deterministic ancestry stats and attack profiles", () => {
    const sheet = character({ proficiency: 3, equipment: [weapon()] });
    const base = resolvePlayerCharacterStatsWithCards(sheet, []);
    const cards = [
      alwaysCard("ancestry.galapa", "galapa"),
      alwaysCard("ancestry.giant", "giant"),
      alwaysCard("ancestry.human", "human"),
      alwaysCard("ancestry.simiah", "simiah"),
    ];
    const stats = resolvePlayerCharacterStatsWithCards(sheet, cards);
    expect(stats.majorThreshold.value).toBe(base.majorThreshold.value + 3);
    expect(stats.severeThreshold.value).toBe(base.severeThreshold.value + 3);
    expect(stats.maxHp.value).toBe(base.maxHp.value + 1);
    expect(stats.maxStress.value).toBe(base.maxStress.value + 1);
    expect(stats.evasion.value).toBe(base.evasion.value + 1);
    expect(resolveWeaponAttackWithCards(sheet, cards, weapon()).item.range).toBe("Very Close");
    expect(weapon().range).toBe("Melee");

    const profiles = deriveCardAttackProfiles(sheet, [
      alwaysCard("ancestry.drakona", "drakona"),
      alwaysCard("ancestry.ribbet", "ribbet"),
    ]);
    expect(profiles).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "Elemental Breath", trait: "instinct", range: "Very Close", damage: "d8", damageType: "Magical" }),
      expect.objectContaining({ name: "Long Tongue", trait: "finesse", range: "Close", damage: "d12", damageType: "Physical" }),
    ]));
  });

  it("applies only player-confirmed costs and keeps usage correctable", () => {
    const goblin = alwaysCard("ancestry.goblin", "goblin");
    const used = executeCardAction({
      character: character({ stress: 0 }), cards: [goblin], sourceInstanceId: "goblin",
      featureId: "danger-sense", actionId: "use-danger-sense",
    });
    expect(used.character.marked.stress).toBe(1);
    expect(used.cards[0].states["danger-sense.danger-sense-use"]).toEqual({ kind: "usage", used: 1 });
    expect(used.triggerMutations).toEqual([]);
    expect(used.externalInstructions).toEqual([]);

    const corrected = mutateCardState({
      character: used.character, cards: used.cards, instanceId: "goblin",
      featureId: "danger-sense", stateId: "danger-sense-use", operation: "decrement",
    });
    expect(corrected[0].states["danger-sense.danger-sense-use"]).toEqual({ kind: "usage", used: 0 });
    expect(completeShortRest(used.cards, used.character)[0].states["danger-sense.danger-sense-use"]).toEqual({ kind: "usage", used: 0 });
  });

  it.each([
    ["ancestry.drakona", "scales", "use-scales", "stress", 1],
    ["ancestry.dwarf", "thick-skin", "use-thick-skin", "stress", 2],
    ["ancestry.dwarf", "increased-fortitude", "use-increased-fortitude", "hope", 3],
    ["ancestry.elf", "quick-reactions", "use-quick-reactions", "stress", 1],
    ["ancestry.faerie", "luckbender", "use-luckbender", "hope", 3],
    ["ancestry.faerie", "wings", "use-wings", "stress", 1],
    ["ancestry.faun", "kick", "use-kick", "stress", 1],
    ["ancestry.firbolg", "charge", "use-charge", "stress", 1],
    ["ancestry.fungril", "death-connection", "use-death-connection", "stress", 1],
    ["ancestry.human", "adaptability", "use-adaptability", "stress", 1],
    ["ancestry.infernis", "fearless", "use-fearless", "stress", 2],
    ["ancestry.katari", "feline-instincts", "use-feline-instincts", "hope", 2],
    ["ancestry.orc", "tusks", "use-tusks", "hope", 1],
    ["ancestry.ribbet", "long-tongue", "use-long-tongue", "stress", 1],
  ] as const)("executes %s#%s as a cost-only player confirmation", (definitionId, featureId, actionId, resource, amount) => {
    const source = alwaysCard(definitionId, "source");
    const sheet = character({ stress: 0, hope: 6 });
    const result = executeCardAction({ character: sheet, cards: [source], sourceInstanceId: "source", featureId, actionId });
    expect(result.character.marked[resource]).toBe(sheet.marked[resource] + (resource === "stress" ? amount : -amount));
    expect(result.triggerMutations).toEqual([]);
    expect(result.rollRequests).toEqual([]);
    expect(result.externalInstructions).toEqual([]);
  });

  it("keeps Retract and Luckbender state correctable and rejects unavailable costs atomically", () => {
    const galapa = alwaysCard("ancestry.galapa", "galapa");
    const retracted = executeCardAction({ character: character({ stress: 0 }), cards: [galapa], sourceInstanceId: "galapa", featureId: "retract", actionId: "retract" });
    expect(retracted.character.marked.stress).toBe(1);
    expect(retracted.cards[0].states["retract.retracted"]).toEqual({ kind: "toggle", value: true });
    expect(mutateCardState({ character: retracted.character, cards: retracted.cards, instanceId: "galapa", featureId: "retract", stateId: "retracted", operation: "set", value: false })[0].states["retract.retracted"]).toEqual({ kind: "toggle", value: false });

    const faerie = alwaysCard("ancestry.faerie", "faerie");
    const used = executeCardAction({ character: character({ hope: 3 }), cards: [faerie], sourceInstanceId: "faerie", featureId: "luckbender", actionId: "use-luckbender" });
    expect(used.cards[0].states["luckbender.luckbender-use"]).toEqual({ kind: "usage", used: 1 });
    expect(applyCardLifecycleEvent(used.cards, "sessionStart", { character: used.character })[0].states["luckbender.luckbender-use"]).toEqual({ kind: "usage", used: 0 });

    const dwarf = alwaysCard("ancestry.dwarf", "dwarf");
    const before = JSON.stringify([dwarf]);
    expectCardError(() => executeCardAction({ character: character({ hope: 2 }), cards: [dwarf], sourceInstanceId: "dwarf", featureId: "increased-fortitude", actionId: "use-increased-fortitude" }), "insufficient-hope");
    expect(JSON.stringify([dwarf])).toBe(before);
  });

  it("bounds Know the Tide by Level while allowing correction after Level decreases", () => {
    const seaborne = alwaysCard("community.seaborne", "seaborne");
    const levelFour = {
      ...character(),
      baseStats: { ...character().baseStats, level: 4 },
    };
    let cards: CharacterCardInstance[] = [seaborne];
    for (let index = 0; index < 4; index += 1) {
      cards = mutateCardState({ character: levelFour, cards, instanceId: "seaborne", featureId: "know-the-tide", stateId: "tide-tokens", operation: "increment" });
    }
    expect(cards[0].states["know-the-tide.tide-tokens"]).toEqual({ kind: "tokens", value: 4 });
    expectCardError(() => mutateCardState({ character: levelFour, cards, instanceId: "seaborne", featureId: "know-the-tide", stateId: "tide-tokens", operation: "increment" }), "invalid-state");

    const levelThree = { ...levelFour, baseStats: { ...levelFour.baseStats, level: 3 } };
    cards = mutateCardState({ character: levelThree, cards, instanceId: "seaborne", featureId: "know-the-tide", stateId: "tide-tokens", operation: "decrement" });
    expect(cards[0].states["know-the-tide.tide-tokens"]).toEqual({ kind: "tokens", value: 3 });
    expect(applyCardLifecycleEvent(cards, "sessionEnd", { character: levelThree })[0].states["know-the-tide.tide-tokens"]).toEqual({ kind: "tokens", value: 0 });
  });

  it("tracks explicit Community usage and costs without enforcing narrative outcomes", () => {
    const orderborne = alwaysCard("community.orderborne", "orderborne");
    const dedicated = executeCardAction({ character: character(), cards: [orderborne], sourceInstanceId: "orderborne", featureId: "dedicated", actionId: "use-dedicated" });
    expect(dedicated.cards[0].states["dedicated.dedicated-use"]).toEqual({ kind: "usage", used: 1 });
    expect(dedicated.rollRequests).toEqual([]);
    expect(completeLongRest(dedicated.cards, dedicated.character)[0].states["dedicated.dedicated-use"]).toEqual({ kind: "usage", used: 0 });

    const wanderborne = alwaysCard("community.wanderborne", "wanderborne");
    const nomadic = executeCardAction({ character: character({ hope: 1 }), cards: [wanderborne], sourceInstanceId: "wanderborne", featureId: "nomadic-pack", actionId: "use-nomadic-pack" });
    expect(nomadic.character.marked.hope).toBe(0);
    expect(nomadic.cards[0].states["nomadic-pack.nomadic-pack-use"]).toEqual({ kind: "usage", used: 1 });
    expect(nomadic.externalInstructions).toEqual([]);
    expect(applyCardLifecycleEvent(nomadic.cards, "sessionStart", { character: nomadic.character })[0].states["nomadic-pack.nomadic-pack-use"]).toEqual({ kind: "usage", used: 0 });
    expectCardError(() => executeCardAction({ character: character({ hope: 0 }), cards: [wanderborne], sourceInstanceId: "wanderborne", featureId: "nomadic-pack", actionId: "use-nomadic-pack" }), "insufficient-hope");
  });

  it("grants Luckbringer Hope only on an explicit session start", () => {
    const halfling = alwaysCard("ancestry.halfling", "halfling");
    const sheet = character({ hope: 2 });
    expect(sheet.marked.hope).toBe(2);
    const started = applyCardLifecycleEventWithCharacter([halfling], "sessionStart", sheet);
    expect(started.character.marked.hope).toBe(3);
    expect(started.cards[0].states["luckbringer.luckbringer-use"]).toEqual({ kind: "usage", used: 1 });
  });
});

describe("curated Class feature runtime", () => {
  const classCard = (definitionId: string, id = definitionId) =>
    createCharacterCardInstance({ id, definitionId, location: { kind: "always" } });

  it("manages declared state operations and rejects unknown or overflowing state", () => {
    const wizard = classCard("class.wizard", "wizard");
    const changed = mutateCardState({
      character: character(), cards: [wizard], instanceId: "wizard",
      featureId: "strange-patterns", stateId: "pattern-number",
      operation: "set", value: 12, lifecycleWindow: "longRest",
    });
    expect(changed[0].states["strange-patterns.pattern-number"]).toEqual({ kind: "selectedValue", value: 12 });
    expectCardError(() => mutateCardState({
      character: character(), cards: changed, instanceId: "wizard",
      featureId: "strange-patterns", stateId: "pattern-number",
      operation: "set", value: 13, lifecycleWindow: "longRest",
    }), "invalid-state");
    expectCardError(() => mutateCardState({
      character: character(), cards: [wizard], instanceId: "wizard",
      featureId: "strange-patterns", stateId: "pattern-number",
      operation: "set", value: 6,
    }), "invalid-state");
    expectCardError(() => mutateCardState({
      character: character(), cards: changed, instanceId: "wizard",
      featureId: "strange-patterns", stateId: "missing", operation: "clear",
    }), "invalid-state");
  });

  it("supports every shared player-correction operation within runtime bounds", () => {
    const seraph = classCard("class.seraph", "seraph-corrections");
    const spellcaster = {
      ...character(),
      spellcastTrait: "knowledge" as const,
      baseStats: { ...character().baseStats, knowledge: 2 },
    };
    const stored = mutateCardState({
      character: spellcaster,
      cards: [seraph],
      instanceId: seraph.id,
      featureId: "prayer-dice",
      stateId: "prayer-dice",
      operation: "store",
      values: [4],
    });
    expect(stored[0].states["prayer-dice.prayer-dice"]).toEqual({
      kind: "storedResults",
      values: [4],
    });
    const removed = mutateCardState({
      character: spellcaster,
      cards: stored,
      instanceId: seraph.id,
      featureId: "prayer-dice",
      stateId: "prayer-dice",
      operation: "spend",
      value: 4,
    });
    expect(removed[0].states["prayer-dice.prayer-dice"]).toEqual({
      kind: "storedResults",
      values: [],
    });
    const beforeInvalidStore = structuredClone(stored);
    expectCardError(
      () =>
        mutateCardState({
          character: spellcaster,
          cards: stored,
          instanceId: seraph.id,
          featureId: "prayer-dice",
          stateId: "prayer-dice",
          operation: "store",
          values: [5],
        }),
      "invalid-state",
    );
    expect(stored).toEqual(beforeInvalidStore);

    const guardian = classCard("class.guardian", "guardian-corrections");
    const advanced = mutateCardState({
      character: character(),
      cards: [guardian],
      instanceId: guardian.id,
      featureId: "unstoppable",
      stateId: "unstoppable-die",
      operation: "advance",
    });
    expect(advanced[0].states["unstoppable.unstoppable-die"]).toEqual({
      kind: "stepDie",
      face: 2,
    });
    const steppedBack = mutateCardState({
      character: character(),
      cards: advanced,
      instanceId: guardian.id,
      featureId: "unstoppable",
      stateId: "unstoppable-die",
      operation: "decrement",
    });
    expect(steppedBack[0].states["unstoppable.unstoppable-die"]).toEqual({
      kind: "stepDie",
      face: 1,
    });

    const slayer = classCard(
      "subclass.warrior.call-of-the-slayer.foundation",
      "slayer-corrections",
    );
    const gained = mutateCardState({
      character: character(),
      cards: [slayer],
      instanceId: slayer.id,
      featureId: "slayer",
      stateId: "slayer-dice",
      operation: "increment",
    });
    expect(gained[0].states["slayer.slayer-dice"]).toEqual({
      kind: "dicePool",
      remaining: 1,
    });
    const spent = mutateCardState({
      character: character(),
      cards: gained,
      instanceId: slayer.id,
      featureId: "slayer",
      stateId: "slayer-dice",
      operation: "spend",
    });
    expect(spent[0].states["slayer.slayer-dice"]).toEqual({
      kind: "dicePool",
      remaining: 0,
    });
  });

  it("generates and clears Prayer Dice through session lifecycle events", () => {
    const seraph = classCard("class.seraph", "seraph");
    const sheet = {
      ...character(),
      spellcastTraits: ["knowledge" as const],
      spellcastTrait: "knowledge" as const,
      baseStats: { ...character().baseStats, knowledge: 3 },
    };
    const started = applyCardLifecycleEvent([seraph], "sessionStart", { character: sheet, random: () => 0.5 });
    expect(started[0].states["prayer-dice.prayer-dice"]).toEqual({ kind: "storedResults", values: [3, 3, 3] });
    const ended = applyCardLifecycleEvent(started, "sessionEnd", { character: sheet });
    expect(ended[0].states["prayer-dice.prayer-dice"]).toEqual({ kind: "storedResults", values: [] });
  });

  it("rolls only the level-scaled Rally Die and consumes its correctable session use", () => {
    const bard = classCard("class.bard", "bard");
    const highLevel = {
      ...character(),
      baseStats: { ...character().baseStats, level: 5 },
    };
    const rolled = executeCardAction({
      character: highLevel, cards: [bard], sourceInstanceId: "bard",
      featureId: "rally", actionId: "rally-die",
    });
    expect(rolled.cards[0].states["rally.rally-use"]).toEqual({ kind: "usage", used: 1 });
    expect(rolled.externalInstructions).toEqual([]);
    expect(rolled.rollRequests[0]).toMatchObject({
      rollType: "feature", dice: [{ sides: 8, tone: "neutral" }],
      source: { definitionId: "class.bard", featureId: "rally" },
    });
    expect(rolled.character.marked.stress).toBe(highLevel.marked.stress);
    expectCardError(() => executeCardAction({
      character: highLevel, cards: rolled.cards, sourceInstanceId: "bard",
      featureId: "rally", actionId: "rally-die",
    }), "usage-exhausted");
  });

  it("keeps Prayer Dice as stored marks the player spends and applies by hand", () => {
    const seraph = classCard("class.seraph", "seraph");
    // No action: the die is removed when spent and its value is applied by the player.
    expect(getCardDefinition("class.seraph")!.features.find((feature) => feature.id === "prayer-dice")!.actions).toEqual([]);
    seraph.states["prayer-dice.prayer-dice"] = { kind: "storedResults", values: [2, 4] };
    const sheet = character({ hope: 1 });
    const spent = mutateCardState({
      character: sheet, cards: [seraph], instanceId: "seraph",
      featureId: "prayer-dice", stateId: "prayer-dice", operation: "spend", value: 4,
    });
    expect(spent[0].states["prayer-dice.prayer-dice"]).toEqual({ kind: "storedResults", values: [2] });
    // Spending a die changes nothing else: Hope is the player's to gain.
    expect(sheet.marked.hope).toBe(1);
  });

  it("advances Unstoppable when the player invokes it, with no damage recorded", () => {
    const guardian = classCard("class.guardian", "guardian");
    // The mode is Sheet-owned state: off, the action names it as the reason.
    try {
      executeCardAction({ character: character(), cards: [guardian], sourceInstanceId: "guardian", featureId: "unstoppable", actionId: "advance-unstoppable" });
      throw new Error("Expected condition-not-met");
    } catch (error) {
      expect(error).toBeInstanceOf(CardActionError);
      expect((error as CardActionError).code).toBe("condition-not-met");
      expect((error as CardActionError).condition).toMatchObject({ kind: "mode", stateId: "unstoppable" });
    }
    const active = executeCardAction({ character: character(), cards: [guardian], sourceInstanceId: "guardian", featureId: "unstoppable", actionId: "become-unstoppable" });
    const unrecorded = executeCardAction({
      character: active.character, cards: active.cards, sourceInstanceId: "guardian",
      featureId: "unstoppable", actionId: "advance-unstoppable",
    });
    expect(unrecorded.cards[0].states["unstoppable.unstoppable-die"]).toMatchObject({ kind: "stepDie" });
    expect(unrecorded.cards[0].states).not.toEqual(active.cards[0].states);
    const advanced = executeCardAction({
      character: active.character, cards: active.cards, sourceInstanceId: "guardian",
      featureId: "unstoppable", actionId: "advance-unstoppable",
      trigger: { id: "damage", kind: "damage", timing: "completed", direction: "outgoing", hpMarked: 1, armorSlotsMarked: 0 },
    });
    expect(advanced.cards[0].states["unstoppable.unstoppable-die"]).toEqual({ kind: "stepDie", face: 2 });
    expect(JSON.stringify(advanced.cards)).not.toContain("targetId");
    const atMaximum = structuredClone(advanced.cards);
    atMaximum[0].states["unstoppable.unstoppable-die"] = { kind: "stepDie", face: 4 };
    const ended = executeCardAction({
      character: active.character, cards: atMaximum, sourceInstanceId: "guardian",
      featureId: "unstoppable", actionId: "advance-unstoppable",
      trigger: { id: "final-damage", kind: "damage", timing: "completed", direction: "outgoing", hpMarked: 1, armorSlotsMarked: 0 },
    });
    expect(ended.cards[0].states["unstoppable.unstoppable"]).toEqual({ kind: "mode", value: "inactive" });
  });

  it("drops Unstoppable and resets its die on scene end and on any rest", () => {
    const guardian = classCard("class.guardian", "guardian");
    const active = executeCardAction({ character: character(), cards: [guardian], sourceInstanceId: "guardian", featureId: "unstoppable", actionId: "become-unstoppable" });
    const advanced = executeCardAction({
      character: active.character, cards: active.cards, sourceInstanceId: "guardian",
      featureId: "unstoppable", actionId: "advance-unstoppable",
      trigger: { id: "damage", kind: "damage", timing: "completed", direction: "outgoing", hpMarked: 1, armorSlotsMarked: 0 },
    });
    for (const event of ["sceneEnd", "shortRest", "longRest"] as const) {
      const cleared = applyCardLifecycleEvent(advanced.cards, event, { character: active.character })[0];
      expect(cleared.states["unstoppable.unstoppable"]).toEqual({ kind: "mode", value: "inactive" });
      expect(cleared.states["unstoppable.unstoppable-die"]).toEqual({ kind: "stepDie", face: 1 });
    }
  });

  it("stores no Ranger Focus target and rerolls only after explicit invocation", () => {
    const ranger = classCard("class.ranger", "ranger");
    const focused = executeCardAction({
      character: character({ hope: 2 }), cards: [ranger], sourceInstanceId: "ranger",
      featureId: "rangers-focus", actionId: "set-rangers-focus",
      trigger: { id: "focus-hit", kind: "attack", timing: "succeeded", hopeDie: 8, fearDie: 3 },
    });
    expect(focused.character.marked.hope).toBe(1);
    expect(focused.cards[0].states["rangers-focus.focus"]).toEqual({ kind: "mode", value: "active" });
    expect(JSON.stringify(focused.cards)).not.toContain("target");
    const roll: CardCompletedRollResult = {
      id: "failed-focus-attack", characterId: character().id, rollType: "duality",
      dice: [{ sides: 12, value: 2, tone: "hope" }, { sides: 12, value: 9, tone: "fear" }],
      modifier: 0, total: 11,
    };
    const rerolled = executeCardAction({
      character: focused.character, cards: focused.cards, sourceInstanceId: "ranger",
      featureId: "rangers-focus", actionId: "end-focus-to-reroll",
      trigger: { id: roll.id, kind: "attack", timing: "failed", hopeDie: 2, fearDie: 9 },
      completedRoll: roll, random: () => 0.5,
    });
    expect(rerolled.cards[0].states["rangers-focus.focus"]).toEqual({ kind: "mode", value: "none" });
    expect(rerolled.transformedRolls[0]).toMatchObject({ previousResultId: roll.id, source: { featureId: "rangers-focus" } });
    expect(roll.dice.map((die) => die.value)).toEqual([2, 9]);
  });

  it("rerolls selected damage dice immutably and rolls back invalid commands", () => {
    const sorcerer = classCard("class.sorcerer", "sorcerer");
    const completedRoll: CardCompletedRollResult = {
      id: "damage-1", characterId: character().id, rollType: "damage",
      dice: [{ sides: 8, value: 1, tone: "damage" }, { sides: 8, value: 7, tone: "damage" }],
      modifier: 2, total: 10, damageType: "magic",
    };
    const sheet = character({ hope: 3 });
    const result = executeCardAction({
      character: sheet, cards: [sorcerer], sourceInstanceId: "sorcerer",
      featureId: "hope-volatile-magic", actionId: "volatile-magic",
      completedRoll, selectedDice: [0], random: () => 0.5,
    });
    expect(result.character.marked.hope).toBe(0);
    expect(result.transformedRolls[0]).toMatchObject({
      previousResultId: "damage-1", total: 14,
      source: { definitionId: "class.sorcerer", featureId: "hope-volatile-magic" },
    });
    expect(result.transformedRolls[0].dice.map((die) => die.value)).toEqual([5, 7]);
    expect(completedRoll.dice.map((die) => die.value)).toEqual([1, 7]);
    expectCardError(() => executeCardAction({
      character: sheet, cards: [sorcerer], sourceInstanceId: "sorcerer",
      featureId: "hope-volatile-magic", actionId: "volatile-magic",
      completedRoll, selectedDice: [9],
    }), "invalid-selection");
    // A result of another kind counts as no linked roll: the Hope is spent,
    // that result is untouched, and the reroll is the player's to make.
    for (const unrelated of [
      { ...completedRoll, damageType: "physical" as const },
      { ...completedRoll, appliedFeatureIds: ["class.sorcerer#hope-volatile-magic"] },
      undefined,
    ]) {
      const manual = executeCardAction({
        character: sheet, cards: [sorcerer], sourceInstanceId: "sorcerer",
        featureId: "hope-volatile-magic", actionId: "volatile-magic",
        completedRoll: unrelated, selectedDice: [0],
      });
      expect(manual.character.marked.hope).toBe(0);
      expect(manual.transformedRolls).toEqual([]);
      expect(manual.manualRollChanges).toEqual([
        expect.objectContaining({ change: "rerollSelected", rollType: "damage" }),
      ]);
    }
    expect(sheet.marked.hope).toBe(3);
  });

  it("moves a selected Domain Card and resolves its canonical level", () => {
    const cards = [
      classCard("class.sorcerer", "sorcerer"),
      domainCard("domain.arcana.rune-ward", "loadout", "rune-ward"),
    ];
    const result = executeCardAction({
      character: character({ hope: 0 }), cards, sourceInstanceId: "sorcerer",
      featureId: "channel-raw-power", actionId: "channel-for-hope",
      selections: { "loadout-card": "rune-ward" },
    });
    expect(result.character.marked.hope).toBe(1);
    expect(result.cards.find((card) => card.id === "rune-ward")?.location).toEqual({ kind: "domain", zone: "vault" });
  });

  it("derives temporary Class modifiers with canonical provenance", () => {
    const warrior = classCard("class.warrior", "warrior");
    const activated = executeCardAction({
      character: character({ hope: 3 }), cards: [warrior], sourceInstanceId: "warrior",
      featureId: "hope-no-mercy", actionId: "no-mercy",
    });
    expect(deriveActiveCardModifiers(activated.character, activated.cards)).toEqual([
      expect.objectContaining({
        stat: "attackRolls", value: 1,
        source: {
          id: "warrior", type: "class", label: "class.warrior",
          definitionId: "class.warrior", featureId: "hope-no-mercy", mechanicId: "attack-bonus",
        },
      }),
    ]);
    const rested = completeShortRest(activated.cards, activated.character);
    expect(deriveActiveCardModifiers(activated.character, rested)).toEqual([]);
  });

  it("tracks independent Foundation uses and applies owned resources", () => {
    const troubadour = classCard("subclass.bard.troubadour.foundation", "troubadour");
    const relaxing = executeCardAction({
      character: character({ hp: 2, hope: 1 }), cards: [troubadour], sourceInstanceId: "troubadour",
      featureId: "gifted-performer", actionId: "perform-relaxing-song",
    });
    expect(relaxing.character.marked.hp).toBe(1);
    expect(relaxing.cards[0].states["gifted-performer.relaxing-song"]).toEqual({ kind: "usage", used: 1 });
    expect(relaxing.cards[0].states["gifted-performer.epic-song"]).toEqual({ kind: "usage", used: 0 });
    expect(relaxing.externalInstructions).toEqual([]);
    const epic = executeCardAction({
      character: relaxing.character, cards: relaxing.cards, sourceInstanceId: "troubadour",
      featureId: "gifted-performer", actionId: "perform-epic-song",
    });
    expect(epic.character.marked.hope).toBe(1);
    expect(epic.cards[0].states["gifted-performer.epic-song"]).toEqual({ kind: "usage", used: 1 });
    const heartbreaking = executeCardAction({
      character: epic.character, cards: epic.cards, sourceInstanceId: "troubadour",
      featureId: "gifted-performer", actionId: "perform-heartbreaking-song",
    });
    expect(heartbreaking.character.marked.hope).toBe(2);
    expect(heartbreaking.cards[0].states["gifted-performer.heartbreaking-song"]).toEqual({ kind: "usage", used: 1 });
    expectCardError(() => executeCardAction({
      character: relaxing.character, cards: relaxing.cards, sourceInstanceId: "troubadour",
      featureId: "gifted-performer", actionId: "perform-relaxing-song",
    }), "usage-exhausted");
  });

  it("applies Foundation permanent modifiers and trigger alternatives", () => {
    const cards = [
      classCard("subclass.guardian.stalwart.foundation", "stalwart"),
      classCard("subclass.guardian.vengeance.foundation", "vengeance"),
      classCard("subclass.wizard.school-of-war.foundation", "war-wizard"),
    ];
    const modifiers = deriveActiveCardModifiers(character(), cards);
    expect(modifiers).toEqual(expect.arrayContaining([
      expect.objectContaining({ stat: "majorThreshold", value: 1 }),
      expect.objectContaining({ stat: "severeThreshold", value: 1 }),
      expect.objectContaining({ stat: "maxStress", value: 1 }),
      expect.objectContaining({ stat: "maxHp", value: 1 }),
    ]));

    const elementalist = classCard("subclass.sorcerer.elemental-origin.foundation", "elementalist");
    const result = executeCardAction({
      character: character({ hope: 2 }), cards: [elementalist], sourceInstanceId: "elementalist",
      featureId: "elementalist", actionId: "elemental-action",
      trigger: { id: "trait-roll", kind: "traitRoll", timing: "before", trait: "agility" },
    });
    expect(result.character.marked.hope).toBe(1);
    expect(result.rollModifiers[0]).toMatchObject({ rollId: "trait-roll", rollType: "trait", value: 2 });
  });

  it("gains Courage when the player invokes it, whatever the dice showed", () => {
    const brave = classCard("subclass.warrior.call-of-the-brave.foundation", "brave");
    const courage = executeCardAction({
      character: character({ hope: 1 }), cards: [brave], sourceInstanceId: "brave",
      featureId: "courage", actionId: "gain-courage",
      trigger: { id: "fear-roll", kind: "dualityRoll", timing: "resolved", hopeDie: 2, fearDie: 8, succeeded: false },
    });
    expect(courage.character.marked.hope).toBe(2);
    // Physical dice, or a use the GM allows: no roll in the app is needed.
    const unrecorded = executeCardAction({
      character: character({ hope: 1 }), cards: [brave], sourceInstanceId: "brave",
      featureId: "courage", actionId: "gain-courage",
    });
    expect(unrecorded.character.marked.hope).toBe(2);

  });

  it("transforms Foundation damage rolls and converts remaining Slayer Dice", () => {
    const sorcerer = classCard("subclass.sorcerer.primal-origin.foundation", "primal");
    const damage: CardCompletedRollResult = {
      id: "magic-damage", characterId: character().id, rollType: "damage",
      dice: [{ sides: 8, value: 3, tone: "damage" }, { sides: 8, value: 6, tone: "damage" }],
      modifier: 2, total: 11, damageType: "magic",
    };
    const doubled = executeCardAction({
      character: character({ stress: 0 }), cards: [sorcerer], sourceInstanceId: "primal",
      featureId: "manipulate-magic", actionId: "double-magic-damage",
      completedRoll: damage, selectedDice: [0],
    });
    expect(doubled.character.marked.stress).toBe(1);
    expect(doubled.transformedRolls[0]).toMatchObject({ total: 14, previousResultId: "magic-damage" });
    expect(doubled.transformedRolls[0].dice.map((die) => die.value)).toEqual([6, 6]);

    const slayer = classCard("subclass.warrior.call-of-the-slayer.foundation", "slayer");
    slayer.states["slayer.slayer-dice"] = { kind: "dicePool", remaining: 3 };
    const session = applyCardLifecycleEventWithCharacter([slayer], "sessionEnd", character({ hope: 1 }));
    expect(session.character.marked.hope).toBe(4);
    expect(session.cards[0].states["slayer.slayer-dice"]).toEqual({ kind: "dicePool", remaining: 0 });
  });

  it("derives Spirit Weapon without mutating the equipped weapon", () => {
    const seraph = classCard("subclass.seraph.divine-wielder.foundation", "divine-wielder");
    const equipped = weapon();
    const sheet = {
      ...character({ equipment: [equipped] }),
      spellcastTraits: ["presence" as const],
      spellcastTrait: "presence" as const,
    };
    const spirit = deriveCardAttackProfiles(sheet, [seraph]).find(
      (profile) =>
        profile.sourceFeatureId === "spirit-weapon" &&
        profile.trait === "presence",
    );
    expect(spirit).toMatchObject({
      range: "Close", trait: "presence", damage: "d8", damageType: "Magical",
      sourceDefinitionId: "subclass.seraph.divine-wielder.foundation",
    });
    expect(equipped).toMatchObject({ range: "Melee", damageType: "Physical" });
  });

  it("does not invent a Spellcast attack profile without an available Spellcast trait", () => {
    const seraph = classCard("subclass.seraph.divine-wielder.foundation", "divine-wielder");
    const sheet = { ...character({ equipment: [weapon()] }), spellcastTrait: undefined };
    expect(deriveCardAttackProfiles(sheet, [])).toEqual([]);
    expect(deriveCardAttackProfiles(sheet, [seraph])).toContainEqual(expect.objectContaining({ sourceFeatureId: "spirit-weapon", trait: "strength" }));
  });

  it("uses the highest available Spellcast trait for Thorn Skin while keeping its marks correctable", () => {
    const thorn = domainCard("domain.sage.thorn-skin", "loadout", "thorn");
    const druid = classCard("subclass.druid.warden-of-renewal.foundation", "druid-foundation");
    const seraph = classCard("subclass.seraph.divine-wielder.foundation", "seraph-foundation");
    const sheet = {
      ...character({ hope: 4, stress: 0 }),
      spellcastTrait: undefined,
      baseStats: { ...character().baseStats, instinct: 2, strength: 4 },
    };
    const activated = executeCardAction({ character: sheet, cards: [thorn, druid, seraph], sourceInstanceId: "thorn", featureId: "main", actionId: "activate-thorn-skin" });
    expect(activated.character.marked.hope).toBe(3);
    expect(activated.cards[0].states["main.current-tokens"]).toEqual({ kind: "tokens", value: 4 });
    expect(activated.cards[0].states["main.thorn-skin-use"]).toEqual({ kind: "usage", used: 1 });

    const prepared = executeCardAction({ character: activated.character, cards: activated.cards, sourceInstanceId: "thorn", featureId: "main", actionId: "spend-tokens-and-roll", inputs: { tokens: 3 } });
    expect(prepared.cards[0].states["main.current-tokens"]).toEqual({ kind: "tokens", value: 1 });
    expect(prepared.rollRequests[0]).toMatchObject({ rollType: "feature", modifier: 0 });
    expect(prepared.rollRequests[0].dice).toHaveLength(3);

    const corrected = mutateCardState({ character: prepared.character, cards: prepared.cards, instanceId: "thorn", featureId: "main", stateId: "current-tokens", operation: "increment" });
    expect(corrected[0].states["main.current-tokens"]).toEqual({ kind: "tokens", value: 2 });
    const rested = applyCardLifecycleEvent(corrected, "shortRest", { character: prepared.character });
    expect(rested[0].states["main.current-tokens"]).toEqual({ kind: "tokens", value: 0 });
    expect(rested[0].states["main.thorn-skin-use"]).toEqual({ kind: "usage", used: 0 });
  });

  it("clamps Banish to 1d20 and preserves contextual Spellcast choices", () => {
    const banish = domainCard("domain.codex.banish", "loadout", "banish");
    const druid = classCard("subclass.druid.warden-of-renewal.foundation", "druid-foundation");
    const seraph = classCard("subclass.seraph.divine-wielder.foundation", "seraph-foundation");
    const sheet = { ...character(), spellcastTrait: undefined, baseStats: { ...character().baseStats, instinct: -1, strength: 0 } };
    const feature = executeCardAction({ character: sheet, cards: [banish, druid, seraph], sourceInstanceId: "banish", featureId: "main", actionId: "feature-roll" });
    expect(feature.rollRequests[0].dice).toHaveLength(1);
    expect(feature.rollRequests[0]).toMatchObject({ rollType: "feature", summary: "highest" });

    const spell = executeCardAction({ character: sheet, cards: [banish, druid, seraph], sourceInstanceId: "banish", featureId: "main", actionId: "spellcast-roll", spellcastTrait: "strength" });
    expect(spell.rollRequests[0]).toMatchObject({ rollType: "spellcast", trait: "strength" });

    const contextual = executeCardAction({
      character: sheet,
      cards: [banish, druid, seraph],
      sourceInstanceId: "banish",
      featureId: "main",
      actionId: "spellcast-roll",
    });
    expect(contextual.rollRequests[0]).toMatchObject({
      rollType: "spellcast",
      trait: "spellcast",
      selectedSpellcastSource: undefined,
      spellcastSources: [
        expect.objectContaining({ trait: "instinct", value: -1 }),
        expect.objectContaining({
          trait: "strength",
          value: 0,
          recommended: true,
        }),
      ],
    });
  });

  it("keeps Copycat text opaque and Spellcharge dice attached to damage guidance", () => {
    const copycat = domainCard("domain.grace.copycat", "loadout", "copycat");
    const noted = mutateCardState({ character: character(), cards: [copycat], instanceId: "copycat", featureId: "main", stateId: "copied-feature", operation: "set", value: "Arcane Reflection" });
    expect(noted[0].states["main.copied-feature"]).toEqual({ kind: "textNote", value: "Arcane Reflection" });
    const copied = executeCardAction({ character: character({ hope: 6 }), cards: noted, sourceInstanceId: "copycat", featureId: "main", actionId: "copy-feature", inputs: { level: 7 } });
    expect(copied.character.marked.hope).toBe(2);

    const charge = domainCard("domain.midnight.spellcharge", "loadout", "charge");
    charge.states["main.spellcharge-tokens"] = { kind: "tokens", value: 3 };
    const spent = executeCardAction({ character: character(), cards: [charge], sourceInstanceId: "charge", featureId: "main", actionId: "spend-tokens-and-damage-roll", inputs: { tokens: 2 } });
    expect(spent.rollRequests[0]).toMatchObject({ rollType: "damage" });
    expect(spent.rollRequests[0].dice).toHaveLength(2);
    expect(spent.externalInstructions).toEqual([]);
    expect(spent.cards[0].states["main.spellcharge-tokens"]).toEqual({ kind: "tokens", value: 1 });
  });

  it("bounds dynamic token spends and keeps their Damage Roll provenance atomic", () => {
    const charge = domainCard("domain.midnight.spellcharge", "loadout", "charge");
    charge.states["main.spellcharge-tokens"] = { kind: "tokens", value: 2 };
    const before = structuredClone(charge);
    expectCardError(
      () => executeCardAction({
        character: character(),
        cards: [charge],
        sourceInstanceId: "charge",
        featureId: "main",
        actionId: "spend-tokens-and-damage-roll",
        inputs: { tokens: 3 },
      }),
      "invalid-action-input",
    );
    expect(charge).toEqual(before);

    const spent = executeCardAction({
      character: character(),
      cards: [charge],
      sourceInstanceId: "charge",
      featureId: "main",
      actionId: "spend-tokens-and-damage-roll",
      inputs: { tokens: 2 },
    });
    expect(spent.cards[0].states["main.spellcharge-tokens"]).toEqual({ kind: "tokens", value: 0 });
    expect(spent.rollRequests[0]).toMatchObject({
      rollType: "damage",
      source: {
        definitionId: "domain.midnight.spellcharge",
        featureId: "main",
        actionId: "spend-tokens-and-damage-roll",
        mechanicId: "damage-roll",
      },
    });
    expect(spent.rollRequests[0].dice).toHaveLength(2);
  });

  it("enforces reviewed tracker caps and safe integer corrections", () => {
    const upstaged = domainCard("domain.grace.never-upstaged", "loadout", "upstaged");
    const atCap = mutateCardState({
      character: character(),
      cards: [upstaged],
      instanceId: "upstaged",
      featureId: "main",
      stateId: "current-tokens",
      operation: "set",
      value: 25,
    });
    expectCardError(
      () => mutateCardState({
        character: character(),
        cards: atCap,
        instanceId: "upstaged",
        featureId: "main",
        stateId: "current-tokens",
        operation: "increment",
      }),
      "invalid-state",
    );
    expectCardError(
      () => mutateCardState({
        character: character(),
        cards: [upstaged],
        instanceId: "upstaged",
        featureId: "main",
        stateId: "current-tokens",
        operation: "set",
        value: 1.5,
      }),
      "invalid-state",
    );
  });

  it("derives warning-only immunities and clears only their declared lifecycle", () => {
    const yarrow = domainCard("domain.codex.book-of-yarrow", "loadout", "yarrow");
    const activated = executeCardAction({
      character: character({ hope: 6 }),
      cards: [yarrow],
      sourceInstanceId: "yarrow",
      featureId: "magic-immunity",
      actionId: "spend-hope-and-activate",
    });
    expect(activated.character.marked.hope).toBe(1);
    expect(deriveActiveCardDamageImmunities(activated.character, activated.cards)).toEqual([
      expect.objectContaining({
        damageType: "magic",
        source: expect.objectContaining({ definitionId: "domain.codex.book-of-yarrow" }),
      }),
    ]);
    const rested = applyCardLifecycleEvent(activated.cards, "shortRest", { character: activated.character });
    expect(deriveActiveCardDamageImmunities(activated.character, rested)).toEqual([]);

    const specter = domainCard("domain.midnight.specter-of-the-dark", "loadout", "specter");
    const spectral = executeCardAction({
      character: character(),
      cards: [specter],
      sourceInstanceId: "specter",
      featureId: "main",
      actionId: "mark-stress-and-become-spectral",
    });
    expect(deriveActiveCardDamageImmunities(spectral.character, spectral.cards)[0]?.damageType).toBe("physical");
    const corrected = mutateCardState({
      character: spectral.character,
      cards: spectral.cards,
      instanceId: "specter",
      featureId: "main",
      stateId: "spectral",
      operation: "set",
      value: false,
    });
    expect(deriveActiveCardDamageImmunities(spectral.character, corrected)).toEqual([]);
  });

  it("presents ownership-active Domain features without counting or copying them", () => {
    const notorious = domainCard("domain.grace.notorious", "loadout", "notorious");
    expect(isCardPresentedAsOwnedFeature(notorious)).toBe(true);
    expect(countDomainCardsTowardLoadoutLimit([notorious])).toBe(0);
    expect(notorious.location).toEqual({ kind: "domain", zone: "loadout" });
    expect(() => domainCard("domain.grace.notorious", "vault", "invalid-notorious")).toThrowError(
      new CardActionError("invalid-card-location"),
    );
  });

  it("exposes Create Construct rolls without creating construct state", () => {
    const construct = domainCard("domain.codex.book-of-exota", "loadout", "exota");
    const wizard = classCard("subclass.wizard.school-of-war.foundation", "wizard-foundation");
    const sheet = { ...character({ hope: 3 }), spellcastTrait: "knowledge" as const };
    expect(deriveCardAttackProfiles(sheet, [construct, wizard]).some((candidate) => candidate.sourceFeatureId === "create-construct")).toBe(false);
    const damage = executeCardAction({ character: sheet, cards: [construct, wizard], sourceInstanceId: "exota", featureId: "create-construct", actionId: "damage-roll" });
    expect(damage.rollRequests[0]).toMatchObject({ rollType: "damage", damageType: "physical", modifier: 3 });
    expect(damage.rollRequests[0].dice).toHaveLength(2);
    expect(Object.keys(damage.cards[0].states)).not.toContain("create-construct.active");
  });

  it("enforces eligible reroll faces against the completed Damage Roll", () => {
    const card = domainCard("domain.blade.not-good-enough", "loadout", "not-good-enough");
    const completedRoll: CardCompletedRollResult = {
      id: "damage", characterId: character().id, rollType: "damage",
      dice: [{ sides: 8, value: 1 }, { sides: 8, value: 4 }, { sides: 8, value: 2 }],
      modifier: 0, total: 7,
    };
    const transformed = executeCardAction({ character: character(), cards: [card], sourceInstanceId: card.id, featureId: "main", actionId: "reroll-ones-twos", completedRoll, selectedDice: [0, 2], random: () => 0.5 });
    expect(transformed.transformedRolls[0].dice.map((die) => die.value)).toEqual([5, 4, 5]);
    expect(() => executeCardAction({ character: character(), cards: [card], sourceInstanceId: card.id, featureId: "main", actionId: "reroll-ones-twos", completedRoll, selectedDice: [1] })).toThrowError(new CardActionError("invalid-selection"));
  });

  it("keeps Vitality in the Vault and atomically projects exactly two confirmed benefits", () => {
    const vitality = domainCard("domain.blade.vitality", "vault", "vitality");
    const selected = mutateCardState({ character: character(), cards: [vitality], instanceId: vitality.id, featureId: "main", stateId: "benefits", operation: "set", value: ["stress-slot", "damage-thresholds"] });
    const stats = resolvePlayerCharacterStatsWithCards(character(), selected);
    expect(stats.maxStress.value).toBe(character().baseStats.maxStress + 1);
    expect(stats.majorThreshold.value).toBe(character().baseStats.majorThreshold + 2);
    expect(stats.severeThreshold.value).toBe(character().baseStats.severeThreshold + 2);
    expect(() => mutateCardState({ character: character(), cards: selected, instanceId: vitality.id, featureId: "main", stateId: "benefits", operation: "set", value: ["stress-slot"] })).toThrowError(new CardActionError("invalid-state"));
    expect(() => recallDomainCard({ character: character(), cards: selected, incomingInstanceId: vitality.id })).toThrowError(new CardActionError("invalid-selection"));
    expect(() => rearrangeDomainCardsForRest(selected, { [vitality.id]: "loadout" })).toThrowError(new CardActionError("invalid-card-location"));
  });

  it("applies Untouchable only from the Loadout using rounded resolved Agility", () => {
    const sheet = { ...character(), baseStats: { ...character().baseStats, agility: 2 } };
    const active = [
      domainCard("domain.bone.untouchable", "loadout", "untouchable"),
      domainCard("domain.bone.bone-touched", "loadout", "bone-touched"),
      domainCard("domain.bone.boost", "loadout", "boost"),
      domainCard("domain.bone.redirect", "loadout", "redirect"),
    ];
    expect(resolvePlayerCharacterStatsWithCards(sheet, active).evasion.value).toBe(sheet.baseStats.evasion + 2);
    const vaulted = active.map((card) => card.id === "untouchable" ? { ...card, location: { kind: "domain", zone: "vault" } as const } : card);
    expect(resolvePlayerCharacterStatsWithCards(sheet, vaulted).evasion.value).toBe(sheet.baseStats.evasion);
  });

  it("keeps Frenzy mode effects and its Long Rest use independently correctable", () => {
    const frenzy = domainCard("domain.blade.frenzy", "loadout", "frenzy");
    const active = mutateCardState({ character: character(), cards: [frenzy], instanceId: frenzy.id, featureId: "main", stateId: "frenzied", operation: "set", value: true });
    const stats = resolvePlayerCharacterStatsWithCards(character(), active);
    expect(stats.damageRolls.value).toBe(10);
    expect(stats.severeThreshold.value).toBe(character().baseStats.severeThreshold + 8);
    expect(isCardResourceOperationRestricted(character(), active, "armorSlots", "mark")).toBe(true);
    expect(active[0].states["main.frenzy-use"]).toEqual({ kind: "usage", used: 0 });
    const inactive = mutateCardState({ character: character(), cards: active, instanceId: frenzy.id, featureId: "main", stateId: "frenzied", operation: "set", value: false });
    expect(resolvePlayerCharacterStatsWithCards(character(), inactive).damageRolls.value).toBe(0);
    expect(isCardResourceOperationRestricted(character(), inactive, "armorSlots", "mark")).toBe(false);
  });
});
