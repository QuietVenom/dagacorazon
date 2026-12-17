import { describe, expect, it } from "vitest";
import {
  applyCardLifecycleEvent,
  createCharacterCardInstance,
  executeCardAction,
  mutateCardState,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime";
import { cardLabeler } from "@/lib/card-labeler";
import { getCardDefinition } from "@/lib/card-catalog";
import {
  alwaysCard,
  character,
  domainCard,
  expectCardError,
} from "@/lib/card-runtime-test-helpers";

// The owner's answers of 2026-12-16 and 2026-12-17 to the reviewed card cases
// (`openspec/changes/review-card-mechanics-findings`).

const classCard = (definitionId: string, id: string) =>
  createCharacterCardInstance({ id, definitionId, location: { kind: "always" } });

const run = (
  sheet: ReturnType<typeof character>,
  cards: ReturnType<typeof domainCard>[],
  sourceInstanceId: string,
  featureId: string,
  actionId: string,
  extra: Partial<Parameters<typeof executeCardAction>[0]> = {},
) => executeCardAction({ character: sheet, cards, sourceInstanceId, featureId, actionId, ...extra });

describe("a button for each player-owned cost the text names", () => {
  it("marks the Stress of the Vampire's Feed", () => {
    const sheet = character({ stress: 0 });
    const result = run(sheet, [alwaysCard("transformation.vampire", "vampire")], "vampire", "feed", "feed");
    expect(result.character.marked.stress).toBe(1);
  });

  it("clears the Stress of Signature Move and spends the Hope of Rune Ward", () => {
    const cleared = run(character({ stress: 2 }), [domainCard("domain.bone.signature-move", "loadout", "move")], "move", "main", "clear-stress");
    expect(cleared.character.marked.stress).toBe(1);
    const sheet = character({ hope: 2 });
    const ward = run(sheet, [domainCard("domain.arcana.rune-ward", "loadout", "ward")], "ward", "main", "spend-hope");
    expect(ward.character.marked.hope).toBe(1);
  });

  it("always spends the Hope of Splintering Strike: its use is its own mark", () => {
    const card = domainCard("domain.bone.splintering-strike", "loadout", "strike");
    const first = run(character({ hope: 3 }), [card], "strike", "main", "splintering-strike");
    expect(first.character.marked.hope).toBe(2);
    expect(first.cards[0].states["main.splintering-use"]).toEqual({ kind: "usage", used: 0 });
    const second = run(first.character, first.cards, "strike", "main", "splintering-strike");
    expect(second.character.marked.hope).toBe(1);
  });
});

describe("a switch that charges what turning it on costs", () => {
  it.each([
    ["domain.sage.conjure-swarm", "conjure-beetles", "beetles-active"],
    ["domain.sage.force-of-nature", "transform", "transformed"],
  ])("%s marks 1 Stress and turns on", (definitionId, actionId, stateId) => {
    const card = domainCard(definitionId, "loadout", "card");
    const result = run(character({ stress: 0 }), [card], "card", "main", actionId);
    expect(result.character.marked.stress).toBe(1);
    expect(result.cards[0].states[`main.${stateId}`]).toEqual({ kind: "toggle", value: true });
  });
});

describe("Unbreakable", () => {
  it("rolls its d6 and places itself in the Vault", () => {
    const card = domainCard("domain.valor.unbreakable", "loadout", "unbreakable");
    const result = run(character(), [card], "unbreakable", "main", "feature-roll");
    expect(result.rollRequests[0]).toMatchObject({ rollType: "feature", dice: [{ sides: 6 }] });
    expect(result.cards[0].location).toEqual({ kind: "domain", zone: "vault" });
  });
});

describe("Sensory Projection", () => {
  it("spends its once-per-rest use on the Spellcast Roll and leaves Projecting a plain switch", () => {
    const feature = getCardDefinition("domain.arcana.sensory-projection")!.features[0];
    expect(feature.actions.map((action) => [action.id, action.usageStateId])).toEqual([
      ["spellcast-roll", "projection-use"],
    ]);
    expect(feature.mechanics.some((mechanic) => mechanic.kind === "state")).toBe(false);
  });
});

describe("one Cloaked, the Rogue's", () => {
  const rogue = () => classCard("class.rogue", "rogue");
  const cloaked = (cards: readonly { id: string; states: Record<string, unknown> }[]) =>
    cards.find((card) => card.id === "rogue")!.states["cloaked.cloaked"];

  it.each([
    ["subclass.rogue.nightwalker.foundation", "shadow-stepper", "shadow-step"],
    ["subclass.rogue.nightwalker.mastery", "vanishing-act", "vanish"],
  ])("%s marks 1 Stress and turns on the class's mark, keeping no copy", (definitionId, featureId, actionId) => {
    const feature = getCardDefinition(definitionId)!.features.find((item) => item.id === featureId)!;
    expect(feature.states).toEqual([]);
    const result = run(character({ stress: 0 }), [rogue(), classCard(definitionId, "nightwalker")], "nightwalker", featureId, actionId);
    expect(result.character.marked.stress).toBe(1);
    expect(cloaked(result.cards)).toEqual({ kind: "mode", value: "active" });
    // A rest clears the one mark, as it cleared each copy before.
    expect(cloaked(applyCardLifecycleEvent(result.cards, "shortRest", { character: result.character }))).toEqual({
      kind: "mode",
      value: "inactive",
    });
  });

  it("names the missing class card instead of marking the Stress", () => {
    expectCardError(
      () => run(character({ stress: 0 }), [classCard("subclass.rogue.nightwalker.mastery", "nightwalker")], "nightwalker", "vanishing-act", "vanish"),
      "inactive-card",
    );
  });
});

describe("Champion's Edge", () => {
  const card = () => domainCard("domain.blade.champions-edge", "loadout", "edge");

  it("takes one to three distinct options at 1 Hope each", () => {
    const sheet = character({ hope: 3, hp: 2, armorSlots: 1 });
    const two = run(sheet, [card()], "edge", "main", "champions-edge", { alternativeIds: ["clear-hp", "clear-armor"] });
    expect(two.character.marked).toMatchObject({ hope: 1, hp: 1, armorSlots: 0 });
    const three = run(sheet, [card()], "edge", "main", "champions-edge", { alternativeIds: ["clear-hp", "clear-armor", "target"] });
    expect(three.character.marked.hope).toBe(0);
    expect(three.externalInstructions).toHaveLength(1);
  });

  it("refuses none, a repeat, and more Hope than the character has", () => {
    const sheet = character({ hope: 1, hp: 2, armorSlots: 1 });
    expectCardError(() => run(sheet, [card()], "edge", "main", "champions-edge", { alternativeIds: [] }), "invalid-alternative");
    expectCardError(() => run(sheet, [card()], "edge", "main", "champions-edge", { alternativeIds: ["clear-hp", "clear-hp"] }), "invalid-alternative");
    expectCardError(() => run(sheet, [card()], "edge", "main", "champions-edge", { alternativeIds: ["clear-hp", "clear-armor"] }), "insufficient-hope");
  });
});

describe("Adept", () => {
  const adept = () => classCard("subclass.wizard.school-of-knowledge.foundation", "adept");

  it("marks 1 Stress, spends no Hope, and prepares the chosen Experience at twice its modifier", () => {
    const sheet = character({ stress: 0 });
    const experience = sheet.experiences[0];
    const result = run(sheet, [adept()], "adept", "adept", "use-adept", { selections: { experience: experience.id } });
    expect(result.character.marked.stress).toBe(1);
    expect(result.character.marked.hope).toBe(sheet.marked.hope);
    expect(result.rollRequests[0]).toMatchObject({
      rollType: "trait",
      bonusOnly: true,
      modifier: experience.modifier * 2,
      bonuses: [{ label: experience.name, value: experience.modifier * 2 }],
    });
  });

  it("asks for the Experience", () => {
    expectCardError(() => run(character(), [adept()], "adept", "adept", "use-adept"), "invalid-selection");
  });
});

describe("Never Upstaged and Preservation Blast", () => {
  it("adds nothing to damage with no token", () => {
    const sheet = character();
    const card = domainCard("domain.grace.never-upstaged", "loadout", "upstaged");
    expect(resolvePlayerCharacterStatsWithCards(sheet, [card]).damageRolls.value).toBe(
      resolvePlayerCharacterStatsWithCards(sheet, []).damageRolls.value,
    );
    const one = mutateCardState({ character: sheet, cards: [card], instanceId: "upstaged", featureId: "main", stateId: "current-tokens", operation: "increment" });
    expect(resolvePlayerCharacterStatsWithCards(sheet, one).damageRolls.value).toBe(
      resolvePlayerCharacterStatsWithCards(sheet, []).damageRolls.value + 5,
    );
  });

  it("rolls at least one die of Preservation Blast", () => {
    const damage = getCardDefinition("domain.arcana.preservation-blast")!.features[0].mechanics.find(
      (mechanic) => mechanic.kind === "roll" && mechanic.rollType === "damage",
    );
    expect(damage).toMatchObject({ dice: { count: { kind: "reference", source: "spellcastTrait", min: 1 } } });
  });
});

describe("English labels written where the identifier in words reads wrong", () => {
  it("keeps the apostrophe, the hyphen, the small word, and HP", () => {
    expect(cardLabeler("domain.blade.champions-edge", "en").action("main", "champions-edge")).toBe("Champion’s Edge");
    expect(cardLabeler("domain.blade.battle-hardened", "en").action("main", "battle-hardened")).toBe("Battle-Hardened");
    expect(cardLabeler("class.bard", "en").action("hope-make-a-scene", "make-a-scene")).toBe("Make a Scene");
    expect(cardLabeler("subclass.druid.warden-of-renewal.mastery", "en").effect("defender", "reduce-ally-hp-marked-by-1")).toBe(
      "Reduce Ally HP Marked by 1",
    );
  });
});
