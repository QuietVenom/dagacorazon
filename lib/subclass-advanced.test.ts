import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { describe, expect, it } from "vitest";
import {
  CardActionError,
  applyCardLifecycleEvent,
  cardStateKey,
  cardUseSpent,
  createCharacterCardInstance,
  executeCardAction,
  mutateCardState,
  recallDomainCard,
  resolveCardDiceSize,
  resolveCardUsageLimit,
  resolvePlayerCharacterStatsWithCards,
  type CharacterCardInstance,
  type CardCompletedRollResult,
} from "@/lib/card-runtime";
import { getCardDefinition } from "@/lib/card-catalog";
import {
  RangerCompanionError,
  createRangerCompanion,
  executeRangerCompanionAction,
  rangerCompanionTrainingBudget,
  resolveRangerCompanion,
  LOYAL_FRIEND_USE,
} from "@/lib/ranger-companion";
import { type PlayerCharacterSheet } from "@/lib/player-character";
import { upgradePlayerCharacterRecordV19 } from "@/lib/player-character-record-upgrade";

const always = (definitionId: string, id = definitionId): CharacterCardInstance =>
  createCharacterCardInstance({ id, definitionId, location: { kind: "always" } });

function character(overrides: { level?: number; hope?: number; hp?: number; stress?: number } = {}): PlayerCharacterSheet {
  return {
    ...createTestPlayerCharacter(),
  baseStats: { ...createTestPlayerCharacter().baseStats, level: overrides.level ?? 5 },
    modifiers: [],
    equipment: [],
    marked: {
      ...createTestPlayerCharacter().marked,
      hope: overrides.hope ?? 4,
      hp: overrides.hp ?? 1,
      stress: overrides.stress ?? 1,
      armorSlots: 1,
    },
  };
}

const expectError = (run: () => unknown, code: string) => {
  try {
    run();
    throw new Error("expected failure");
  } catch (error) {
    expect((error as CardActionError | RangerCompanionError).message).toBe(code);
  }
};

describe("Specialization and Mastery amplifications", () => {
  it("Devout raises Sparing Touch to 2 uses and deactivates safely", () => {
    const foundation = always("subclass.seraph.divine-wielder.foundation", "divine-wielder");
    const devout = always("subclass.seraph.divine-wielder.specialization", "devout");
    const definition = getCardDefinition("subclass.seraph.divine-wielder.foundation");
    const feature = definition?.features.find((item) => item.id === "sparing-touch");
    const state = feature?.states.find((item) => item.id === "sparing-touch");
    if (!feature || state?.kind !== "usage") throw new Error("missing sparing touch");

    expect(resolveCardUsageLimit(character(), [foundation], foundation, feature, state)).toBe(1);
    expect(resolveCardUsageLimit(character(), [foundation, devout], foundation, feature, state)).toBe(2);

    const first = executeCardAction({
      character: character(), cards: [foundation, devout], sourceInstanceId: "divine-wielder",
      featureId: "sparing-touch", actionId: "use-sparing-touch", alternativeId: "self-hp",
    });
    const second = executeCardAction({
      character: first.character, cards: first.cards, sourceInstanceId: "divine-wielder",
      featureId: "sparing-touch", actionId: "use-sparing-touch", alternativeId: "self-hp",
    });
    expectError(() => executeCardAction({
      character: second.character, cards: second.cards, sourceInstanceId: "divine-wielder",
      featureId: "sparing-touch", actionId: "use-sparing-touch", alternativeId: "self-hp",
    }), "usage-exhausted");

    const withoutDevout = second.cards.filter((card) => card.id !== "devout");
    expectError(() => executeCardAction({
      character: second.character, cards: withoutDevout, sourceInstanceId: "divine-wielder",
      featureId: "sparing-touch", actionId: "use-sparing-touch", alternativeId: "self-hp",
    }), "usage-exhausted");
    const corrected = mutateCardState({
      character: second.character, cards: withoutDevout, instanceId: "divine-wielder",
      featureId: "sparing-touch", stateId: "sparing-touch", operation: "decrement",
    });
    expect(corrected.find((card) => card.id === "divine-wielder")?.states["sparing-touch.sparing-touch"]).toEqual({ kind: "usage", used: 1 });
  });

  it("Reliable Backup raises Contacts Everywhere to 3 uses per session", () => {
    const specialization = always("subclass.rogue.syndicate.specialization", "syndicate-spec");
    const mastery = always("subclass.rogue.syndicate.mastery", "syndicate-mastery");
    let state = { character: character(), cards: [specialization, mastery] as readonly CharacterCardInstance[] };
    for (let use = 0; use < 3; use += 1) {
      const result = executeCardAction({
        character: state.character, cards: state.cards, sourceInstanceId: "syndicate-spec",
        featureId: "contacts-everywhere", actionId: "call-contact",
      });
      state = { character: result.character, cards: result.cards };
    }
    expectError(() => executeCardAction({
      character: state.character, cards: state.cards, sourceInstanceId: "syndicate-spec",
      featureId: "contacts-everywhere", actionId: "call-contact",
    }), "usage-exhausted");
    const refreshed = applyCardLifecycleEvent(state.cards, "sessionStart", { character: state.character });
    expect(() => executeCardAction({
      character: state.character, cards: refreshed, sourceInstanceId: "syndicate-spec",
      featureId: "contacts-everywhere", actionId: "call-contact",
    })).not.toThrow();
  });

  it("Epic Poetry raises the Rally Die to a d10 while active", () => {
    const definition = getCardDefinition("class.bard");
    const rally = definition?.features.find((item) => item.id === "rally");
    const mechanic = rally?.mechanics.find((item) => item.id === "rally-die");
    if (mechanic?.kind !== "roll" || !mechanic.dice) throw new Error("missing rally die");
    const epicPoetry = always("subclass.bard.wordsmith.mastery", "epic-poetry");
    expect(resolveCardDiceSize(mechanic.dice, character({ level: 1 }))).toBe(6);
    expect(resolveCardDiceSize(mechanic.dice, character({ level: 1 }), [epicPoetry])).toBe(10);
    expect(resolveCardDiceSize(mechanic.dice, character({ level: 5 }), [])).toBe(8);
  });

  it("Expert and Advanced Training extend the Companion budget with recoverable validation", () => {
    const cards = [
      always("subclass.ranger.beastbound.specialization", "expert"),
      always("subclass.ranger.beastbound.mastery", "advanced"),
    ];
    expect(rangerCompanionTrainingBudget(4)).toBe(3);
    expect(rangerCompanionTrainingBudget(4, [cards[0]])).toBe(4);
    expect(rangerCompanionTrainingBudget(4, cards)).toBe(6);
    expect(rangerCompanionTrainingBudget(4, [
      { definitionId: cards[0].definitionId, location: { kind: "domain", zone: "vault" } },
    ])).toBe(3);

    const companion = {
      ...createRangerCompanion(),
      training: [
        { optionId: "aware" }, { optionId: "aware" }, { optionId: "aware" },
        { optionId: "resilient" },
      ],
    } as ReturnType<typeof createRangerCompanion>;
    expect(resolveRangerCompanion(companion, 4, [cards[0]]).trainingBudget).toBe(4);
    expectError(() => resolveRangerCompanion(companion, 4), "invalid-ranger-companion");
  });

  it("Perfect Recall reduces the Recall Cost once per rest after confirmation", () => {
    const wizardSpec = always("subclass.wizard.school-of-knowledge.specialization", "knowledge-spec");
    const vaultCard = createCharacterCardInstance({
      id: "vault-card", definitionId: "domain.codex.book-of-ava", location: { kind: "domain", zone: "vault" },
    });
    const bookDefinition = getCardDefinition("domain.codex.book-of-ava");
    const recallCost = bookDefinition?.family === "domain" ? bookDefinition.recallCost : 0;
    const base = recallDomainCard({
      character: character(), cards: [wizardSpec, vaultCard], incomingInstanceId: "vault-card",
    });
    const reduced = recallDomainCard({
      character: character(), cards: [wizardSpec, vaultCard], incomingInstanceId: "vault-card",
      perfectRecall: true,
    });
    expect(base.character.marked.stress - character().marked.stress).toBe(recallCost);
    expect(reduced.character.marked.stress - character().marked.stress).toBe(Math.max(0, recallCost - 1));
    expect(reduced.cards.find((card) => card.id === "knowledge-spec")?.states["perfect-recall.perfect-recall-use"]).toEqual({ kind: "usage", used: 1 });
    expectError(() => recallDomainCard({
      character: reduced.character, cards: reduced.cards.map((card) => card.id === "vault-card" ? { ...card, location: { kind: "domain", zone: "vault" } } : card) as CharacterCardInstance[],
      incomingInstanceId: "vault-card", perfectRecall: true,
    }), "usage-exhausted");
  });

  it("Nemesis stores only the owned Prioritized mode and swaps a linked Duality Roll", () => {
    const nemesis = always("subclass.guardian.vengeance.mastery", "nemesis");
    const active = executeCardAction({
      character: character(), cards: [nemesis], sourceInstanceId: "nemesis",
      featureId: "nemesis", actionId: "prioritize",
    });
    expect(character().marked.hope - active.character.marked.hope).toBe(2);
    expect(active.cards[0].states["nemesis.prioritized"]).toEqual({ kind: "mode", value: "active" });
    expect(JSON.stringify(active.cards)).not.toContain("adversary");
    expectError(() => executeCardAction({
      character: active.character, cards: active.cards, sourceInstanceId: "nemesis",
      featureId: "nemesis", actionId: "prioritize",
    }), "condition-not-met");

    const roll: CardCompletedRollResult = {
      id: "attack-roll", characterId: character().id, rollType: "duality",
      dice: [{ sides: 12, value: 3, tone: "hope" }, { sides: 12, value: 9, tone: "fear" }],
      modifier: 1, total: 13,
    };
    const swapped = executeCardAction({
      character: active.character, cards: active.cards, sourceInstanceId: "nemesis",
      featureId: "nemesis", actionId: "swap-against-prioritized",
      trigger: { id: roll.id, kind: "dualityRoll", timing: "resolved", hopeDie: 3, fearDie: 9, succeeded: true },
      completedRoll: roll,
    });
    expect(swapped.triggerMutations[0]).toEqual({ kind: "swapDualityDice", triggerId: roll.id, hopeDie: 9, fearDie: 3 });

    const rested = applyCardLifecycleEvent(active.cards, "shortRest", { character: active.character });
    expect(rested[0].states["nemesis.prioritized"]).toEqual({ kind: "mode", value: "inactive" });
  });

  it("Arcane Charge enters by confirmation, empowers one linked damage roll, and clears", () => {
    const charge = always("subclass.sorcerer.primal-origin.mastery", "arcane-charge");
    const charged = executeCardAction({
      character: character(), cards: [charge], sourceInstanceId: "arcane-charge",
      featureId: "arcane-charge", actionId: "charge-with-hope",
    });
    expect(character().marked.hope - charged.character.marked.hope).toBe(2);
    expect(charged.cards[0].states["arcane-charge.charged"]).toEqual({ kind: "mode", value: "active" });

    const damage: CardCompletedRollResult = {
      id: "damage-roll", characterId: character().id, rollType: "damage",
      dice: [{ sides: 10, value: 6, tone: "damage" }], modifier: 2, total: 8,
    };
    const empowered = executeCardAction({
      character: charged.character, cards: charged.cards, sourceInstanceId: "arcane-charge",
      featureId: "arcane-charge", actionId: "empower-damage",
      trigger: { id: damage.id, kind: "roll", rollType: "damage", timing: "unresolved" },
      completedRoll: damage,
    });
    expect(empowered.transformedRolls[0]?.total).toBe(18);
    expect(empowered.cards[0].states["arcane-charge.charged"]).toEqual({ kind: "mode", value: "inactive" });
  });

  it("Transcendence projects two selected benefits until the next rest", () => {
    const transcendence = always("subclass.sorcerer.elemental-origin.mastery", "transcendence");
    expectError(() => executeCardAction({
      character: character(), cards: [transcendence], sourceInstanceId: "transcendence",
      featureId: "transcendence", actionId: "become-transcendent",
    }), "condition-not-met");
    let selected = mutateCardState({
      character: character(), cards: [transcendence], instanceId: "transcendence",
      featureId: "transcendence", stateId: "first-benefit", operation: "set", value: "severe-threshold",
    });
    selected = mutateCardState({
      character: character(), cards: selected, instanceId: "transcendence",
      featureId: "transcendence", stateId: "second-benefit", operation: "set", value: "evasion",
    });
    const activated = executeCardAction({
      character: character(), cards: selected, sourceInstanceId: "transcendence",
      featureId: "transcendence", actionId: "become-transcendent",
    });
    const cards = activated.cards;
    const stats = resolvePlayerCharacterStatsWithCards(activated.character, cards);
    const base = resolvePlayerCharacterStatsWithCards(activated.character, []);
    expect(stats.severeThreshold.value - base.severeThreshold.value).toBe(4);
    expect(stats.evasion.value - base.evasion.value).toBe(2);
    // The same benefit may be taken twice, and adds up (owner, 2026-12-16).
    const doubled = mutateCardState({
      character: activated.character, cards, instanceId: "transcendence",
      featureId: "transcendence", stateId: "second-benefit", operation: "set", value: "severe-threshold",
    });
    const doubledStats = resolvePlayerCharacterStatsWithCards(activated.character, doubled);
    expect(doubledStats.severeThreshold.value - base.severeThreshold.value).toBe(8);
    expect(doubledStats.evasion.value).toBe(base.evasion.value);
    expectError(() => executeCardAction({
      character: activated.character, cards, sourceInstanceId: "transcendence",
      featureId: "transcendence", actionId: "become-transcendent",
    }), "usage-exhausted");

    const rested = applyCardLifecycleEvent(cards, "shortRest", { character: activated.character });
    const restedStats = resolvePlayerCharacterStatsWithCards(activated.character, rested);
    expect(restedStats.severeThreshold.value).toBe(base.severeThreshold.value);
    expect(rested[0].states["transcendence.first-benefit"]).toEqual({ kind: "mode", value: "none" });
  });

  it("Honed Expertise exposes only its result-neutral d6 Feature Roll", () => {
    const expertise = always("subclass.wizard.school-of-knowledge.mastery", "honed-expertise");
    const requested = executeCardAction({
      character: character(), cards: [expertise], sourceInstanceId: "honed-expertise",
      featureId: "honed-expertise", actionId: "roll-honed-expertise",
    });
    const request = requested.rollRequests[0];
    if (!request) throw new Error("missing Honed Expertise roll request");
    expect(request?.dice).toEqual([{ sides: 6, tone: "neutral" }]);
    expect(requested.externalInstructions).toEqual([]);
    expect(requested.cards[0].states).toEqual({});
    const feature = getCardDefinition(expertise.definitionId)?.features.find((item) => item.id === "honed-expertise");
    expect(feature?.actions.map((action) => action.id)).toEqual(["roll-honed-expertise"]);
  });

  it("Conjure Shield follows unmarked Hope in real time", () => {
    const shield = always("subclass.wizard.school-of-war.specialization", "conjure-shield");
    const withHope = resolvePlayerCharacterStatsWithCards(character({ hope: 2 }), [shield]);
    const withoutHope = resolvePlayerCharacterStatsWithCards(character({ hope: 1 }), [shield]);
    expect(withHope.evasion.value - withoutHope.evasion.value).toBe(withHope.proficiency.value);
  });

  it("moves a version 19 Companion's Loyal Friend mark to the Mastery card", () => {
    const mastery = always("subclass.ranger.beastbound.mastery", "beastbound-mastery");
    const key = cardStateKey(LOYAL_FRIEND_USE.featureId, LOYAL_FRIEND_USE.stateId);
    const upgrade = (loyalFriendUsed: boolean) =>
      upgradePlayerCharacterRecordV19({
        schemaVersion: 19,
        cards: [structuredClone(mastery)],
        companion: { ...createRangerCompanion(), loyalFriendUsed },
      }) as { schemaVersion: number; cards: CharacterCardInstance[]; companion: Record<string, unknown> };

    const spent = upgrade(true);
    expect(spent.schemaVersion).toBe(20);
    expect(spent.companion).not.toHaveProperty("loyalFriendUsed");
    expect(spent.cards[0].states[key]).toEqual({ kind: "usage", used: 1 });
    expect(upgrade(false).cards[0].states[key]).toEqual({ kind: "usage", used: 0 });
    // No Companion, and any other version: nothing else changes.
    expect(upgradePlayerCharacterRecordV19({ schemaVersion: 19, cards: [], companion: null })).toEqual({ schemaVersion: 20, cards: [], companion: null });
    expect(upgradePlayerCharacterRecordV19({ schemaVersion: 18 })).toEqual({ schemaVersion: 18 });
  });

  it("Loyal Friend redirects once per Long Rest mutating only the chosen absorber", () => {
    const masteryCards = [always("subclass.ranger.beastbound.mastery", "beastbound-mastery")];
    const companion = createRangerCompanion();
    const owner = character({ hp: 1 });
    expectError(() => executeRangerCompanionAction({
      character: owner, companion, action: "loyal-friend", absorb: "companion-stress",
    }), "companion-training-required");

    const redirected = executeRangerCompanionAction({
      character: owner, companion, action: "loyal-friend", absorb: "companion-stress", cards: masteryCards,
    });
    expect(redirected.companion.markedStress).toBe(1);
    // The use is the Mastery card's mark: the action names it for the caller.
    expect(redirected.cardUses).toEqual([LOYAL_FRIEND_USE]);
    expect(redirected.character.marked.hp).toBe(owner.marked.hp);
    expectError(() => executeRangerCompanionAction({
      character: owner, companion: redirected.companion, action: "loyal-friend", absorb: "owner-hp", cards: masteryCards, loyalFriendUsed: true,
    }), "companion-action-used");

    // A Long Rest clears the card's mark, like any limited use.
    const mastery = masteryCards[0];
    const key = cardStateKey(LOYAL_FRIEND_USE.featureId, LOYAL_FRIEND_USE.stateId);
    const spent = [{ ...mastery, states: { ...mastery.states, [key]: { kind: "usage" as const, used: 1 } } }];
    expect(cardUseSpent(spent, LOYAL_FRIEND_USE)).toBe(true);
    expect(cardUseSpent(applyCardLifecycleEvent(spent, "shortRest", { character: owner }), LOYAL_FRIEND_USE)).toBe(true);
    expect(cardUseSpent(applyCardLifecycleEvent(spent, "longRest", { character: owner }), LOYAL_FRIEND_USE)).toBe(false);

    const ownerAbsorbs = executeRangerCompanionAction({
      character: owner, companion, action: "loyal-friend", absorb: "owner-hp", cards: masteryCards,
    });
    expect(ownerAbsorbs.character.marked.hp).toBe(owner.marked.hp + 1);
    expect(ownerAbsorbs.companion.markedStress).toBe(0);
  });
});
