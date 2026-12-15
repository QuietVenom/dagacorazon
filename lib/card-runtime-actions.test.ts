import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { describe, expect, it } from "vitest";
import { cardActionErrorText } from "@/lib/card-ui";
import {
  CardActionError,
  createCharacterCardInstance,
  getCardActionAvailability,
  mutateCardState,
  applyCardLifecycleEvent,
  countDomainCardsInLoadout,
  executeCardAction,
  resolvePlayerCharacterStatsWithCards,
  swapDomainCards,
  completeLongRest,
  completeShortRest,
} from "@/lib/card-runtime";

import {
  codexCards,
  character,
  expectCardError,
  empower,
  freeRecall,
  touchedCards,
  touchedAction,
} from "@/lib/card-runtime-test-helpers";

describe("Codex-Touched actions", () => {
  it("marks one Stress and applies Proficiency only to the triggering roll", () => {
    const cards = codexCards();
    const sheet = character({ stress: 1, proficiency: 3 });
    const result = empower(cards, sheet);

    expect(result.character.marked.stress).toBe(2);
    expect(result.rollModifiers).toEqual([
      expect.objectContaining({
        rollId: "spellcast-1",
        rollType: "spellcast",
        operation: "add",
        value: 3,
      }),
    ]);
    expect(sheet.marked.stress).toBe(1);
    expect(sheet.modifiers).toEqual([]);
  });

  it("requires four Codex cards, and reports the bonus when no Spellcast Roll is linked", () => {
    expectCardError(() => empower(codexCards(3)), "condition-not-met");
    // No roll made in the app: the Stress is marked and the bonus is the player's to add.
    const unlinked = executeCardAction({
      character: character(),
      cards: codexCards(),
      sourceInstanceId: "codex-touched",
      featureId: "main",
      actionId: "empower-spellcast",
    });
    expect(unlinked.character.marked.stress).toBe(2);
    expect(unlinked.rollModifiers).toEqual([]);
    expect(unlinked.manualRollChanges).toEqual([
      expect.objectContaining({ change: "modifier", rollType: "spellcast", value: 3 }),
    ]);
  });

  it("does not mutate state when Stress is already at its maximum", () => {
    const cards = codexCards();
    const sheet = character({ stress: 6 });
    expectCardError(() => empower(cards, sheet), "stress-limit");
    expect(sheet.marked.stress).toBe(6);
    expect(cards.find((card) => card.id === "codex-touched")?.location).toEqual({
      kind: "domain",
      zone: "loadout",
    });
  });

  it("swaps with a vaulted Domain Card without paying Recall Cost", () => {
    const cards = codexCards();
    const result = freeRecall(cards);
    expect(result.character.marked.stress).toBe(character().marked.stress);
    expect(countDomainCardsInLoadout(result.cards)).toBe(4);
    expect(result.cards.find((card) => card.id === "codex-touched")?.location).toEqual(
      { kind: "domain", zone: "vault" },
    );
    expect(result.cards.find((card) => card.id === "vault-card")?.location).toEqual(
      { kind: "domain", zone: "loadout" },
    );
  });

  it("consumes one use until a Short Rest or Long Rest", () => {
    const first = freeRecall(codexCards());
    const returned = swapDomainCards(first.cards, "vault-card", "codex-touched");
    expectCardError(() => freeRecall(returned), "usage-exhausted");

    const unchanged = applyCardLifecycleEvent(returned, "sessionEnd");
    expectCardError(() => freeRecall(unchanged), "usage-exhausted");

    for (const event of ["shortRest", "longRest"] as const) {
      const refreshed = applyCardLifecycleEvent(returned, event);
      expect(() => freeRecall(refreshed)).not.toThrow();
    }
  });

  it("cannot execute while Codex-Touched is in the vault", () => {
    const cards = codexCards().map((card) =>
      card.id === "codex-touched"
        ? { ...card, location: { kind: "domain", zone: "vault" } as const }
        : card,
    );
    expectCardError(() => empower(cards), "inactive-card");
  });
});

describe("remaining Touched actions", () => {
  it("swaps Arcana Hope and Fear Dice once per rest", () => {
    const first = touchedAction("Arcana", "swap-duality-dice", {
      id: "duality-1",
      kind: "dualityRoll",
      timing: "resolved",
      hopeDie: 9,
      fearDie: 3,
    });
    expect(first.triggerMutations).toEqual([
      {
        kind: "swapDualityDice",
        triggerId: "duality-1",
        hopeDie: 3,
        fearDie: 9,
      },
    ]);
    expectCardError(
      () =>
        touchedAction("Arcana", "swap-duality-dice", {
          id: "duality-2",
          kind: "dualityRoll",
          timing: "resolved",
          hopeDie: 2,
          fearDie: 8,
        }, { cards: first.cards }),
      "usage-exhausted",
    );
  });

  it("spends Bone Hope without mutating the GM attack", () => {
    const sheet = character({ hope: 3 });
    const result = touchedAction("Bone", "avoid-attack", {
      id: "incoming-1",
      kind: "incomingAttack",
      timing: "succeeded",
      target: "self",
    }, { sheet });
    expect(result.character.marked.hope).toBe(0);
    expect(result.triggerMutations).toEqual([]);
    expect(sheet.marked.hope).toBe(3);
    expectCardError(
      () => touchedAction("Bone", "avoid-attack", {
        id: "incoming-2",
        kind: "incomingAttack",
        timing: "succeeded",
        target: "self",
      }, { sheet: character({ hope: 2 }) }),
      "insufficient-hope",
    );
  });

  it("prepares a Duality Roll at double the chosen Sage trait", () => {
    const sheet = character();
    const stats = resolvePlayerCharacterStatsWithCards(sheet, touchedCards("Sage"));
    const agility = touchedAction("Sage", "double-trait", undefined, { alternativeId: "agility", sheet });
    expect(agility.rollRequests).toEqual([
      expect.objectContaining({
        rollType: "trait",
        trait: "agility",
        modifier: stats.agility.value * 2,
        source: expect.objectContaining({ definitionId: "domain.sage.sage-touched" }),
      }),
    ]);
    // Two Duality Dice: Hope and Fear.
    expect(agility.rollRequests[0].dice.map((die) => die.tone)).toEqual(["hope", "fear"]);
    expect(agility.character.marked).toEqual(sheet.marked);
    const instinct = touchedAction("Sage", "double-trait", undefined, { alternativeId: "instinct", sheet });
    expect(instinct.rollRequests[0]).toMatchObject({ trait: "instinct", modifier: stats.instinct.value * 2 });
    // Once per rest: the use is spent, and stays correctable.
    expectCardError(
      () => touchedAction("Sage", "double-trait", undefined, { alternativeId: "agility", cards: agility.cards }),
      "usage-exhausted",
    );
    expectCardError(
      () => touchedAction("Sage", "double-trait", undefined, { alternativeId: "agility", cards: touchedCards("Sage").slice(0, 3) }),
      "condition-not-met",
    );
  });

  it("clears one Valor Armor Slot when the player invokes it, with no damage recorded", () => {
    const result = touchedAction("Valor", "recover-armor", undefined, { sheet: character({ armorSlots: 2 }) });
    expect(result.character.marked.armorSlots).toBe(1);
    // A recorded event that does not match the rule's wording does not block it either.
    const mismatched = touchedAction("Valor", "recover-armor", {
      id: "damage-2",
      kind: "damage",
      timing: "completed",
      direction: "incoming",
      hpMarked: 1,
      armorSlotsMarked: 1,
    }, { sheet: character({ armorSlots: 2 }) });
    expect(mismatched.character.marked.armorSlots).toBe(1);
  });

  it("marks only the Splendor substitution use and leaves the marks to the player", () => {
    const sheet = character({ stress: 1, hope: 3 });
    const used = touchedAction("Splendor", "substitute-damage", undefined, { sheet });
    expect(used.character.marked).toEqual(sheet.marked);
    expect(used.triggerMutations).toEqual([]);
    expect(used.cards.find((card) => card.id === "splendor-touched")?.states["main.damage-substitution-use"]).toEqual({ kind: "usage", used: 1 });
    expectCardError(
      () => touchedAction("Splendor", "substitute-damage", undefined, { cards: used.cards }),
      "usage-exhausted",
    );
  });

  it("lets Midnight-Touched gain 1 Hope once per rest, only at 0 Hope", () => {
    const cards = touchedCards("Midnight");
    const input = {
      cards,
      sourceInstanceId: "midnight-touched",
      featureId: "main",
      actionId: "gain-hope-at-zero",
    };
    // With Hope left, the benefit does not apply and nothing changes.
    expectCardError(
      () => executeCardAction({ ...input, character: character({ hope: 1 }) }),
      "condition-not-met",
    );

    const gained = executeCardAction({ ...input, character: character({ hope: 0 }) });
    expect(gained.character.marked.hope).toBe(1);
    expect(gained.character.marked.stress).toBe(character({ hope: 0 }).marked.stress);
    // No GM resource is recorded: the Fear is resolved at the table.
    expect(gained.externalInstructions).toEqual([]);
    const use = () =>
      gained.cards.find((card) => card.id === "midnight-touched")?.states[
        "main.zero-hope-use"
      ];
    expect(use()).toEqual({ kind: "usage", used: 1 });
    expectCardError(
      () =>
        executeCardAction({
          ...input,
          cards: gained.cards,
          character: character({ hope: 0 }),
        }),
      "usage-exhausted",
    );

    // Either rest returns the use.
    for (const rest of [completeShortRest, completeLongRest]) {
      expect(
        rest(gained.cards, gained.character).find(
          (card) => card.id === "midnight-touched",
        )?.states["main.zero-hope-use"],
      ).toEqual({ kind: "usage", used: 0 });
    }
  });

  it("keeps Midnight-Touched to its reviewed manual Stress control", () => {
    const cards = touchedCards("Midnight");
    const result = executeCardAction({
      character: character({ stress: 1 }),
      cards,
      sourceInstanceId: "midnight-touched",
      featureId: "main",
      actionId: "mark-stress",
    });
    expect(result.character.marked.stress).toBe(2);
    expect(result.rollModifiers).toEqual([]);
    expect(result.triggerMutations).toEqual([]);
  });

  it("executes only the Grace self replacement", () => {
    const armor = createTestPlayerCharacter().equipment.find(
      (item) => item.equippedSlot === "armor",
    );
    if (!armor) throw new Error("Missing preview armor");
    const self = touchedAction("Grace", "mark-armor-instead-of-stress", {
      id: "stress-1",
      kind: "resourceChange",
      timing: "pending",
      resource: "stress",
      target: "self",
      amount: 1,
    }, { sheet: character({ armorSlots: 1, equipment: [armor] }) });
    expect(self.character.marked).toMatchObject({ stress: 1, armorSlots: 2 });
    expect(self.triggerMutations).toEqual([
      expect.objectContaining({ kind: "replaceResource", target: "self" }),
    ]);
  });
});


describe("Elemental Aura waits for a chosen Channeling", () => {
  const warden = (channeling?: "fire") => {
    const foundation = createCharacterCardInstance({
      id: "warden-foundation",
      definitionId: "subclass.druid.warden-of-the-elements.foundation",
      location: { kind: "always" },
    });
    const specialization = createCharacterCardInstance({
      id: "warden-specialization",
      definitionId: "subclass.druid.warden-of-the-elements.specialization",
      location: { kind: "always" },
    });
    const sheet = createTestPlayerCharacter();
    const cards = channeling
      ? mutateCardState({
          character: sheet,
          cards: [foundation, specialization],
          instanceId: foundation.id,
          featureId: "elemental-incarnation",
          stateId: "channeling",
          operation: "set",
          value: channeling,
        })
      : [foundation, specialization];
    return {
      character: sheet,
      cards,
      sourceInstanceId: specialization.id,
      featureId: "elemental-aura",
      actionId: "assume-aura",
      selectedDice: [],
      selections: {},
      inputs: {},
    };
  };

  it("refuses the aura and keeps its use while no element is channeled", () => {
    const input = warden();
    const availability = getCardActionAvailability(input);
    expect(availability).toMatchObject({
      available: false,
      reason: "condition-not-met",
      condition: { kind: "cardModeChosen", stateId: "channeling" },
    });
    expect(() => executeCardAction(input)).toThrow(CardActionError);
    expect(
      cardActionErrorText("condition-not-met", "es", {
        condition: availability.available ? undefined : availability.condition,
      }),
    ).toBe("Elige primero tu Canalización.");
  });

  it("applies the aura and marks its use once an element is channeled", () => {
    const input = warden("fire");
    expect(getCardActionAvailability(input).available).toBe(true);
    const result = executeCardAction(input);
    expect(
      result.cards.find((card) => card.id === "warden-specialization")?.states[
        "elemental-aura.elemental-aura-use"
      ],
    ).toMatchObject({ kind: "usage", used: 1 });
  });
});
