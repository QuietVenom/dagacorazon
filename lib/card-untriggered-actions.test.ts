import { describe, expect, it } from "vitest";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import {
  CardActionError,
  createCharacterCardInstance,
  executeCardAction,
  getCardActionAvailability,
  mutateCardState,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { isTriggerDescribingCondition } from "@/lib/card-runtime/evaluation";
import { cardActionErrorText, manualRollChangeText } from "@/lib/card-ui";
import {
  character,
  touchedCards,
} from "@/lib/card-runtime-test-helpers";
import type { PlayerDomain, PlayerEquipmentItem } from "@/lib/player-character";

const armor: PlayerEquipmentItem = {
  id: "armor", name: "Armor", category: "Armor", equippedSlot: "armor",
  baseScore: 3, baseThresholds: "10 / 16", features: [], effects: [],
};

const classCard = (definitionId: string, id: string) =>
  createCharacterCardInstance({ id, definitionId, location: { kind: "always" } });
const run = (
  cards: CharacterCardInstance[],
  sourceInstanceId: string,
  featureId: string,
  actionId: string,
  sheet = character({ hope: 5, stress: 0 }),
  alternativeId?: string,
) => executeCardAction({ character: sheet, cards, sourceInstanceId, featureId, actionId, alternativeId });

describe("a card action is never blocked by context the Sheet cannot know", () => {
  it("resolves Strange Patterns with physical dice", () => {
    const wizard = classCard("class.wizard", "wizard");
    const hope = run([wizard], "wizard", "strange-patterns", "resolve-strange-pattern", character({ hope: 2 }), "gain-hope");
    expect(hope.character.marked.hope).toBe(3);
    const stress = run([wizard], "wizard", "strange-patterns", "resolve-strange-pattern", character({ stress: 2 }), "clear-stress");
    expect(stress.character.marked.stress).toBe(1);
  });

  it("stores a Slayer Die with no roll in the app, within the pool's capacity", () => {
    const slayer = classCard("subclass.warrior.call-of-the-slayer.foundation", "slayer");
    const stored = run([slayer], "slayer", "slayer", "store-slayer-die", character({ proficiency: 1 }));
    expect(stored.cards[0].states["slayer.slayer-dice"]).toEqual({ kind: "dicePool", remaining: 1 });
    // Capacity is the character's own state: it still bounds the pool.
    expect(() => run(stored.cards, "slayer", "slayer", "store-slayer-die", character({ proficiency: 1 }))).toThrow(CardActionError);
  });

  it("applies rules tied to an attack with no attack recorded", () => {
    const ranger = classCard("class.ranger", "ranger");
    const held = run([ranger], "ranger", "hope-hold-them-off", "hold-them-off", character({ hope: 3 }));
    expect(held.character.marked.hope).toBe(0);
    const focus = run([ranger], "ranger", "rangers-focus", "set-rangers-focus", character({ hope: 1 }));
    expect(focus.character.marked.hope).toBe(0);
    expect(focus.cards[0].states["rangers-focus.focus"]).toEqual({ kind: "mode", value: "active" });
    // Ending Focus to reroll with physical dice: Focus clears, the reroll is the player's.
    const ended = run(focus.cards, "ranger", "rangers-focus", "end-focus-to-reroll");
    expect(ended.cards[0].states["rangers-focus.focus"]).toEqual({ kind: "mode", value: "none" });
    expect(ended.manualRollChanges).toEqual([expect.objectContaining({ change: "rerollDuality" })]);

    const vengeance = classCard("subclass.guardian.vengeance.foundation", "vengeance");
    const revenge = run([vengeance], "vengeance", "revenge", "take-revenge", character({ stress: 0 }));
    expect(revenge.character.marked.stress).toBe(2);
  });

  it("applies rules tied to damage with no damage recorded", () => {
    const stalwart = classCard("subclass.guardian.stalwart.foundation", "stalwart");
    const iron = run([stalwart], "stalwart", "iron-will", "use-iron-will", character({ armorSlots: 0, equipment: [armor] }));
    // Without an Armor Slot to mark, the reason is the Armor Slot, not the damage.
    expect(() => run([stalwart], "stalwart", "iron-will", "use-iron-will", character({ armorSlots: 0 }))).toThrow("armor-limit");
    expect(iron.character.marked.armorSlots).toBe(1);
  });

  it("still blocks a cost the character cannot pay, and names nothing about a trigger", () => {
    const ranger = classCard("class.ranger", "ranger");
    const availability = getCardActionAvailability({
      character: character({ hope: 2 }), cards: [ranger], sourceInstanceId: "ranger",
      featureId: "hope-hold-them-off", actionId: "hold-them-off",
    });
    expect(availability).toMatchObject({ available: false, reason: "insufficient-hope" });
  });

  it("names the Loadout count when a Touched card is below it", () => {
    const cards = touchedCards("Bone").slice(0, 3);
    const availability = getCardActionAvailability({
      character: character({ hope: 5 }), cards, sourceInstanceId: "bone-touched",
      featureId: "main", actionId: "avoid-attack",
    });
    expect(availability).toMatchObject({
      available: false, reason: "condition-not-met",
      condition: { kind: "loadoutDomainCount", domain: "Bone", value: 4 },
    });
    if (availability.available) throw new Error("unreachable");
    expect(cardActionErrorText(availability.reason, "en", { condition: availability.condition })).toBe("Needs 4 Bone cards in the Loadout.");
    expect(cardActionErrorText(availability.reason, "es", { condition: availability.condition })).toBe("Requiere 4 cartas de Bone en el Equipamiento.");
    for (const language of ["en", "es", "pt"] as const) {
      expect(cardActionErrorText("condition-not-met", language)).not.toMatch(/activation|activación|ativação/i);
    }
  });

  it("spends a Slayer Die and reports the die to add when no roll is linked", () => {
    const slayer = classCard("subclass.warrior.call-of-the-slayer.foundation", "slayer");
    slayer.states["slayer.slayer-dice"] = { kind: "dicePool", remaining: 2 };
    const result = executeCardAction({
      character: character(), cards: [slayer], sourceInstanceId: "slayer",
      featureId: "slayer", actionId: "spend-slayer-die-attack",
    });
    expect(result.cards[0].states["slayer.slayer-dice"]).toEqual({ kind: "dicePool", remaining: 1 });
    expect(result.transformedRolls).toEqual([]);
    expect(result.manualRollChanges).toEqual([
      expect.objectContaining({ change: "addStateDie", rollType: "attack", value: 6 }),
    ]);
    expect(manualRollChangeText(result.manualRollChanges, "en")).toBe(
      "Card action applied. Apply to your roll by hand: roll a d6 and add it to your attack roll.",
    );
    expect(manualRollChangeText(result.manualRollChanges, "es")).toContain("tira un d6 y súmalo a tu tirada de ataque");
    expect(manualRollChangeText([], "en")).toBeUndefined();
  });

  it("reports a flat bonus with its sign", () => {
    const result = executeCardAction({
      character: character({ stress: 0 }), cards: touchedCards("Codex"), sourceInstanceId: "codex-touched",
      featureId: "main", actionId: "empower-spellcast",
    });
    expect(manualRollChangeText(result.manualRollChanges, "en")).toBe(
      "Card action applied. Apply to your roll by hand: add +3 to your Spellcast Roll.",
    );
  });

  it("reports a Duality Dice swap when no roll is linked", () => {
    const result = executeCardAction({
      character: character(), cards: touchedCards("Arcana"), sourceInstanceId: "arcana-touched",
      featureId: "main", actionId: "swap-duality-dice",
    });
    expect(result.triggerMutations).toEqual([]);
    expect(result.manualRollChanges).toEqual([expect.objectContaining({ change: "swapDualityDice" })]);
    expect(result.cards.find((card) => card.id === "arcana-touched")?.states["main.swap-dice-use"]).toEqual({ kind: "usage", used: 1 });
  });

  it("marks Armor instead of Stress for Grace-Touched with no event recorded", () => {
    const result = executeCardAction({
      character: character({ armorSlots: 0, equipment: [armor] }), cards: touchedCards("Grace"), sourceInstanceId: "grace-touched",
      featureId: "main", actionId: "mark-armor-instead-of-stress",
    });
    expect(result.character.marked.armorSlots).toBe(1);
  });

  it("never fails any triggered action for a missing roll, attack, or damage", () => {
    const forbidden = new Set(["invalid-trigger-context", "invalid-roll-context"]);
    const outcomes: string[] = [];
    let triggered = 0;
    for (const definition of CARD_DEFINITIONS) {
      for (const feature of definition.features) {
        for (const action of feature.actions) {
          if (action.trigger.kind === "manual") continue;
          triggered += 1;
          const touched = /^domain\.([a-z]+)\.\1-touched$/.exec(definition.id);
          const domain = touched
            ? ((touched[1][0].toUpperCase() + touched[1].slice(1)) as PlayerDomain)
            : undefined;
          let cards: CharacterCardInstance[] = domain
            ? touchedCards(domain)
            : [createCharacterCardInstance({
                id: "source",
                definitionId: definition.id,
                location: definition.family === "domain" ? { kind: "domain", zone: "loadout" } : { kind: "always" },
              })];
          const sourceInstanceId = domain ? `${domain.toLowerCase()}-touched` : "source";
          const sheet = character({ hope: 5, stress: 0, armorSlots: 0, hp: 0, equipment: [armor] });
          let outcome = "ok";
          for (let attempt = 0; attempt < 4; attempt += 1) {
            try {
              executeCardAction({
                character: sheet, cards, sourceInstanceId, featureId: feature.id,
                actionId: action.id, alternativeId: action.alternatives?.[0]?.id,
              });
              outcome = "ok";
              break;
            } catch (error) {
              if (!(error instanceof CardActionError)) throw error;
              outcome = error.code;
              const condition = error.condition;
              // A mode or toggle is the player's own switch: turn it on and retry.
              if (error.code === "condition-not-met" && condition && (condition.kind === "mode" || condition.kind === "toggle")) {
                expect(isTriggerDescribingCondition(condition)).toBe(false);
                cards = mutateCardState({
                  character: sheet, cards, instanceId: sourceInstanceId, featureId: feature.id,
                  stateId: condition.stateId, operation: "set", value: condition.value,
                });
                continue;
              }
              if (error.code === "condition-not-met") {
                expect(condition, `${definition.id}#${action.id}`).toBeDefined();
                expect(isTriggerDescribingCondition(condition!)).toBe(false);
              }
              break;
            }
          }
          expect(forbidden.has(outcome), `${definition.id}#${feature.id}#${action.id}: ${outcome}`).toBe(false);
          outcomes.push(`${definition.id}#${action.id}: ${outcome}`);
        }
      }
    }
    expect(triggered).toBe(35);
    // What is left unavailable is owned state: nothing stored to spend, a card
    // to choose, or a resource the test character does not have marked.
    const blocked = outcomes.filter((outcome) => !outcome.endsWith(": ok"));
    expect(blocked.map((outcome) => outcome.split(": ")[1]).filter((code) => !["invalid-state", "invalid-selection", "usage-exhausted", "invalid-alternative"].includes(code))).toEqual([]);
    expect(blocked).toMatchInlineSnapshot(`
      [
        "class.sorcerer#channel-for-damage: invalid-selection",
        "subclass.warrior.call-of-the-slayer.foundation#spend-slayer-die-attack: invalid-state",
        "subclass.warrior.call-of-the-slayer.foundation#spend-slayer-die-damage: invalid-state",
        "domain.blade.champions-edge#champions-edge: invalid-alternative",
        "domain.bone.swift-step#swift-step: invalid-alternative",
      ]
    `);
  });
});
