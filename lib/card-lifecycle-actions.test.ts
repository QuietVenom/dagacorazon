import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  applyCardLifecycleEventWithCharacter,
  createCharacterCardInstance,
  executeCardAction,
  mutateCardState,
} from "@/lib/card-runtime";
import { validateCardCatalog } from "@/lib/card-validation/catalog";
import {
  alwaysCard,
  character,
  expectCardError,
} from "@/lib/card-runtime-test-helpers";

const SLAYER = "subclass.warrior.call-of-the-slayer.foundation";
const slayerCard = (dice: number) => {
  const card = createCharacterCardInstance({ id: "slayer", definitionId: SLAYER, location: { kind: "always" } });
  card.states["slayer.slayer-dice"] = { kind: "dicePool", remaining: dice };
  return card;
};
const convert = (sheet: ReturnType<typeof character>, cards: ReturnType<typeof slayerCard>[]) =>
  executeCardAction({ character: sheet, cards, sourceInstanceId: "slayer", featureId: "slayer", actionId: "convert-slayer-dice-to-hope" });
const luck = (sheet: ReturnType<typeof character>, cards: ReturnType<typeof alwaysCard>[]) =>
  executeCardAction({ character: sheet, cards, sourceInstanceId: "halfling", featureId: "luckbringer", actionId: "gain-session-hope" });
const LUCK_USE = "luckbringer.luckbringer-use";

describe("card rules that run on a session event are declared actions", () => {
  it("converts Slayer Dice from the card", () => {
    const result = convert(character({ hope: 1 }), [slayerCard(2)]);
    expect(result.character.marked.hope).toBe(3);
    expect(result.cards[0].states["slayer.slayer-dice"]).toEqual({ kind: "dicePool", remaining: 0 });
  });

  it("bounds the Slayer Hope by the Hope maximum and still clears the dice", () => {
    const result = convert(character({ hope: 5 }), [slayerCard(3)]);
    expect(result.character.marked.hope).toBe(6);
    expect(result.cards[0].states["slayer.slayer-dice"]).toEqual({ kind: "dicePool", remaining: 0 });
  });

  it("gains nothing from Slayer at End session after converting by hand", () => {
    const byHand = convert(character({ hope: 1 }), [slayerCard(2)]);
    const ended = applyCardLifecycleEventWithCharacter(byHand.cards, "sessionEnd", byHand.character);
    expect(ended.character.marked.hope).toBe(3);
  });

  it("runs the Slayer action at End session, counting the dice before they are cleared", () => {
    const ended = applyCardLifecycleEventWithCharacter([slayerCard(2)], "sessionEnd", character({ hope: 1 }));
    expect(ended.character.marked.hope).toBe(3);
    expect(ended.cards[0].states["slayer.slayer-dice"]).toEqual({ kind: "dicePool", remaining: 0 });
  });

  it("does not run the Slayer action at Start session", () => {
    const started = applyCardLifecycleEventWithCharacter([slayerCard(2)], "sessionStart", character({ hope: 1 }));
    expect(started.character.marked.hope).toBe(1);
    expect(started.cards[0].states["slayer.slayer-dice"]).toEqual({ kind: "dicePool", remaining: 2 });
  });

  it("gains Luckbringer Hope from the card and marks the per-session use", () => {
    const result = luck(character({ hope: 2 }), [alwaysCard("ancestry.halfling", "halfling")]);
    expect(result.character.marked.hope).toBe(3);
    expect(result.cards[0].states[LUCK_USE]).toEqual({ kind: "usage", used: 1 });
  });

  it("refuses the Luckbringer action while its use is marked", () => {
    const first = luck(character({ hope: 2 }), [alwaysCard("ancestry.halfling", "halfling")]);
    expectCardError(() => luck(first.character, first.cards), "usage-exhausted");
  });

  it("lets the player clear a Luckbringer use marked by mistake", () => {
    const first = luck(character({ hope: 2 }), [alwaysCard("ancestry.halfling", "halfling")]);
    const cleared = mutateCardState({
      character: first.character, cards: first.cards, instanceId: "halfling",
      featureId: "luckbringer", stateId: "luckbringer-use", operation: "decrement",
    });
    expect(cleared[0].states[LUCK_USE]).toEqual({ kind: "usage", used: 0 });
    expect(luck(first.character, cleared).character.marked.hope).toBe(4);
  });

  it("refreshes the use at Start session, gains the Hope, and leaves the use marked", () => {
    const first = luck(character({ hope: 2 }), [alwaysCard("ancestry.halfling", "halfling")]);
    const started = applyCardLifecycleEventWithCharacter(first.cards, "sessionStart", first.character);
    expect(started.character.marked.hope).toBe(4);
    expect(started.cards[0].states[LUCK_USE]).toEqual({ kind: "usage", used: 1 });
    expectCardError(() => luck(started.character, started.cards), "usage-exhausted");
  });

  it("gains no Luckbringer Hope at End session", () => {
    const ended = applyCardLifecycleEventWithCharacter([alwaysCard("ancestry.halfling", "halfling")], "sessionEnd", character({ hope: 2 }));
    expect(ended.character.marked.hope).toBe(2);
  });

  it("gains no Hope from a card that is not active", () => {
    const vaulted = createCharacterCardInstance({
      id: "recovery", definitionId: "domain.bone.recovery", location: { kind: "domain", zone: "vault" },
    });
    const started = applyCardLifecycleEventWithCharacter([vaulted], "sessionStart", character({ hope: 2 }));
    expect(started.character.marked.hope).toBe(2);
  });

  it("places no rest tokens on a card in the Vault, and places them in the Loadout", () => {
    const restoration = (zone: "loadout" | "vault") =>
      createCharacterCardInstance({
        id: zone, definitionId: "domain.splendor.restoration", location: { kind: "domain", zone },
      });
    const rested = applyCardLifecycleEventWithCharacter(
      [alwaysCard("subclass.wizard.school-of-knowledge.foundation", "foundation"), restoration("loadout"), restoration("vault")],
      "longRest",
      character({ hope: 2 }),
    );
    const tokens = (id: string) => {
      const state = rested.cards.find((card) => card.id === id)!.states["main.restoration-tokens"];
      return state.kind === "tokens" ? state.value : -1;
    };
    expect(tokens("loadout")).toBeGreaterThan(0);
    expect(tokens("vault")).toBe(0);
  });

  it("still refreshes a spent use on a card in the Vault", () => {
    const vaulted = createCharacterCardInstance({
      id: "illiat", definitionId: "domain.codex.book-of-illiat", location: { kind: "domain", zone: "vault" },
    });
    const key = Object.keys(vaulted.states).find((name) => vaulted.states[name].kind === "usage")!;
    vaulted.states[key] = { kind: "usage", used: 1 };
    const rested = applyCardLifecycleEventWithCharacter([vaulted], "longRest", character({ hope: 2 }));
    expect(rested.cards[0].states[key]).toEqual({ kind: "usage", used: 0 });
  });

  it("names no card or feature in the lifecycle code", () => {
    const source = readFileSync("lib/card-runtime/lifecycle.ts", "utf8");
    expect(source).not.toMatch(/["'`](ancestry|community|class|subclass|domain|transformation|beastform)\.[a-z]/);
    expect(source).not.toMatch(/(definitionId|definition\.id|feature\.id|featureId)\s*[!=]==/);
  });

  it("rejects a lifecycle event on an action that is not a plain manual action", () => {
    const document = JSON.parse(readFileSync("resources/cards/definitions/ancestries.json", "utf8"));
    const action = document.cards
      .find((card: { id: string }) => card.id === "ancestry.halfling")
      .features.find((feature: { id: string }) => feature.id === "luckbringer").actions[0];
    const lifecycleIssues = () =>
      validateCardCatalog([document], []).filter((issue) => issue.path.endsWith("lifecycleEvent"));
    expect(lifecycleIssues()).toEqual([]);
    action.lifecycleEvent = "longRest";
    expect(lifecycleIssues()).toHaveLength(1);
    action.lifecycleEvent = "sessionStart";
    action.trigger = { kind: "dualityRoll", timing: "resolved" };
    expect(lifecycleIssues()).toHaveLength(1);
  });
});
