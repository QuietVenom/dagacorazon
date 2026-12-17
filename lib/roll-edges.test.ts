import { describe, expect, it } from "vitest";
import {
  executeCardAction,
  mutateCardState,
  resolvePlayerCharacterStatsWithCards,
  type CardRollRequest,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { completeRollAttempt, planCardRequest, planDuality } from "@/lib/dice-roller/planning";
import {
  dualityRollEdges,
  netRollEdge,
  rollEdgesFor,
  type RollEdge,
} from "@/lib/roll-bonuses";
import {
  applyRollBonus,
  mergePreparedRoll,
  sheetAttackRoll,
  sheetTraitRoll,
  withRollEdges,
} from "@/lib/sheet-rolls";
import { alwaysCard, character, domainCard } from "@/lib/card-runtime-test-helpers";

// Advantage and disadvantage (change `dice-advantage-disadvantage`): one d6 on
// a Duality Roll, set by the player, prepared by state the Sheet holds, or
// set by a card's button.

const edge = (id: string, kind: RollEdge["edge"], trait?: RollEdge["trait"]): RollEdge => ({
  id,
  label: id,
  edge: kind,
  trait,
});

const set = (
  cards: CharacterCardInstance[],
  instanceId: string,
  featureId: string,
  stateId: string,
  value: string | boolean | number,
) =>
  mutateCardState({ character: character(), cards, instanceId, featureId, stateId, operation: "set", value });

const edgesOf = (cards: CharacterCardInstance[], kind = {}) =>
  dualityRollEdges(resolvePlayerCharacterStatsWithCards(character(), cards), kind);

const trait = (name: "agility" | "strength") =>
  sheetTraitRoll({ characterId: "test", trait: name, modifier: 1, label: name });

describe("the sum the control arrives on", () => {
  it("cancels one for one and never rolls more than one die", () => {
    expect(netRollEdge([])).toBe("none");
    expect(netRollEdge([edge("a", "advantage")])).toBe("advantage");
    expect(netRollEdge([edge("a", "advantage"), edge("b", "disadvantage")])).toBe("none");
    expect(netRollEdge([edge("a", "advantage"), edge("b", "advantage"), edge("c", "disadvantage")])).toBe("advantage");
    expect(netRollEdge([edge("a", "disadvantage")])).toBe("disadvantage");
  });

  it("counts a source of one trait only on a roll made with it", () => {
    const edges = [edge("air", "advantage", "agility")];
    expect(netRollEdge(edges, "agility")).toBe("advantage");
    expect(netRollEdge(edges, "strength")).toBe("none");
    expect(netRollEdge(edges)).toBe("none");
  });

  it("drops the disadvantages of a roll that ignores them", () => {
    const edges = [edge("feed", "disadvantage"), edge("sure", "ignoreDisadvantage", "agility")];
    expect(netRollEdge(edges, "agility")).toBe("none");
    expect(rollEdgesFor(edges, "agility").map((item) => item.id)).toEqual(["sure"]);
    expect(netRollEdge(edges, "strength")).toBe("disadvantage");
  });
});

describe("the d6 in the roll", () => {
  it("adds the die of advantage and subtracts the die of disadvantage", () => {
    const advantage = planDuality({ id: "a", modifier: 2, edge: "advantage" });
    expect(advantage.dice.map((die) => die.tone)).toEqual(["hope", "fear", "advantage"]);
    expect(completeRollAttempt(advantage, [8, 5, 3], "r").result).toMatchObject({
      kind: "duality", hope: 8, fear: 5, total: 18, edge: { kind: "advantage", value: 3 },
    });
    const disadvantage = planDuality({ id: "d", modifier: 0, edge: "disadvantage" });
    expect(completeRollAttempt(disadvantage, [8, 5, 4], "r").result).toMatchObject({ total: 9 });
  });

  it("reads Hope, Fear, and a critical from the Duality Dice alone", () => {
    const attempt = planCardRequest(trait("agility"), { id: "c", edge: "disadvantage" })!;
    const done = completeRollAttempt(attempt, [7, 7, 6], "r");
    expect(done.cardResult).toMatchObject({ outcome: "critical", total: 7 + 7 + 1 - 6, edge: { kind: "disadvantage", value: 6 } });
    expect(done.cardResult?.dice).toHaveLength(2);
  });

  it("is still a critical success when the d6 of disadvantage makes the total negative", () => {
    const attempt = planCardRequest({ ...trait("agility"), modifier: 0 }, { id: "n", edge: "disadvantage" })!;
    const done = completeRollAttempt(attempt, [1, 1, 5], "r");
    expect(done.result).toMatchObject({ kind: "duality", hope: 1, fear: 1, total: -3 });
    expect(done.cardResult).toMatchObject({
      outcome: "critical",
      total: -3,
      edge: { kind: "disadvantage", value: 5 },
    });
  });

  it("gives no die to a roll that is not a Duality Roll", () => {
    const damage: CardRollRequest = { ...trait("agility"), rollType: "damage", dice: [{ sides: 8, tone: "damage" }] };
    const attempt = planCardRequest(damage, { id: "x", edge: "advantage" })!;
    expect(attempt.dice).toHaveLength(1);
    expect(attempt.edge).toBeUndefined();
  });
});

describe("rolls that arrive prepared from state the Sheet holds", () => {
  it("gives the Vampire disadvantage on every Duality Roll with no Feed tokens", () => {
    const vampire = [alwaysCard("transformation.vampire", "vampire")];
    const empty = set(vampire, "vampire", "feed", "feed-tokens", 0);
    expect(edgesOf(empty).map((item) => item.edge)).toEqual(["disadvantage"]);
    expect(edgesOf(empty)[0].source).toMatchObject({ definitionId: "transformation.vampire", featureId: "feed" });
    const fed = set(vampire, "vampire", "feed", "feed-tokens", 1);
    expect(edgesOf(fed)).toEqual([]);
  });

  it("gives Galapa disadvantage while Retracted", () => {
    const galapa = [alwaysCard("ancestry.galapa", "galapa")];
    expect(edgesOf(galapa)).toEqual([]);
    expect(edgesOf(set(galapa, "galapa", "retract", "retracted", true)).map((item) => item.edge)).toEqual(["disadvantage"]);
  });

  it("gives Shadowhunter advantage on attack rolls only, and not from the Vault", () => {
    const on = set([domainCard("domain.midnight.shadowhunter", "loadout", "hunter")], "hunter", "main", "in-shadow", true);
    expect(edgesOf(on)).toEqual([]);
    expect(edgesOf(on, { attack: true }).map((item) => item.edge)).toEqual(["advantage"]);
    expect(edgesOf(on, { attack: true, spellcast: true }).map((item) => item.edge)).toEqual(["advantage"]);
    const vault = on.map((card) => ({ ...card, location: { kind: "domain" as const, zone: "vault" as const } }));
    expect(edgesOf(vault, { attack: true })).toEqual([]);
  });

  it("gives Air advantage on every roll made with Agility", () => {
    const air = set([alwaysCard("subclass.druid.warden-of-the-elements.foundation", "warden")], "warden", "elemental-incarnation", "channeling", "air");
    const stats = resolvePlayerCharacterStatsWithCards(character(), air);
    const name = () => "Elemental Incarnation";
    expect(netRollEdge(withRollEdges(trait("agility"), stats, name).edges, "agility")).toBe("advantage");
    expect(netRollEdge(withRollEdges(trait("strength"), stats, name).edges, "strength")).toBe("none");
    const attack = withRollEdges(
      sheetAttackRoll({ characterId: "test", sourceId: "bow", trait: "agility", modifier: 1, label: "Bow" }),
      stats,
      name,
    );
    expect(netRollEdge(attack.edges, attack.trait)).toBe("advantage");
    expect(attack.edges?.[0].label).toBe("Elemental Incarnation");
  });

  it("lets a Surefooted Vampire roll Agility without the disadvantage", () => {
    const cards = set(
      [alwaysCard("transformation.vampire", "vampire"), alwaysCard("ancestry.goblin", "goblin")],
      "vampire", "feed", "feed-tokens", 0,
    );
    const stats = resolvePlayerCharacterStatsWithCards(character(), cards);
    const prepared = (name: "agility" | "strength") => withRollEdges(trait(name), stats, () => "x");
    expect(netRollEdge(prepared("agility").edges, "agility")).toBe("none");
    expect(netRollEdge(prepared("strength").edges, "strength")).toBe("disadvantage");
  });

  it("leaves a roll that is not a Duality Roll as it is", () => {
    const cards = set([alwaysCard("transformation.vampire", "vampire")], "vampire", "feed", "feed-tokens", 0);
    const stats = resolvePlayerCharacterStatsWithCards(character(), cards);
    const damage: CardRollRequest = { ...trait("agility"), rollType: "damage", dice: [{ sides: 8, tone: "damage" }] };
    expect(withRollEdges(damage, stats, () => "x")).toBe(damage);
  });
});

describe("a card's button that gives advantage", () => {
  const press = (definitionId: string, featureId: string, actionId: string, sheet = character({ stress: 0, hope: 3 }), extra = {}) => {
    const card = definitionId.startsWith("domain.")
      ? domainCard(definitionId, "loadout", "card")
      : alwaysCard(definitionId, "card");
    return executeCardAction({ character: sheet, cards: [card], sourceInstanceId: "card", featureId, actionId, ...extra });
  };

  it.each([
    ["domain.blade.reckless", "main", "reckless", "stress"],
    ["domain.bone.boost", "main", "boost", "stress"],
    ["ancestry.elf", "quick-reactions", "use-quick-reactions", "stress"],
    ["domain.grace.deft-deceiver", "main", "spend-hope", "hope"],
  ] as const)("%s applies its cost and returns the advantage alone", (definitionId, featureId, actionId, resource) => {
    const result = press(definitionId, featureId, actionId);
    expect(result.character.marked[resource]).toBe(resource === "stress" ? 1 : 2);
    expect(result.rollRequests).toHaveLength(1);
    expect(result.rollRequests[0]).toMatchObject({ bonusOnly: true, modifier: 0, edges: [{ edge: "advantage" }] });
  });

  it("joins the roll being prepared, or waits for the next one", () => {
    const pressed = press("domain.blade.reckless", "main", "reckless").rollRequests[0];
    const reckless = pressed.edges![0];
    const attack = sheetAttackRoll({ characterId: pressed.characterId, sourceId: "sword", trait: "strength", modifier: 2, label: "Sword" });
    // A roll is waiting: it takes the advantage.
    const joined = applyRollBonus(attack, { edge: reckless }, pressed);
    expect(joined.id).toBe(attack.id);
    expect(netRollEdge(joined.edges, joined.trait)).toBe("advantage");
    // None is: the advantage waits, and the roll pressed next takes it.
    const waiting = applyRollBonus(null, { edge: reckless }, pressed);
    expect(waiting).toBe(pressed);
    const next = mergePreparedRoll(waiting, attack);
    expect(next.id).toBe(attack.id);
    expect(next.modifier).toBe(2);
    expect(netRollEdge(next.edges, next.trait)).toBe("advantage");
  });

  it("cancels against a disadvantage the roll arrived with", () => {
    const pressed = press("domain.bone.boost", "main", "boost").rollRequests[0];
    const attack = {
      ...sheetAttackRoll({ characterId: pressed.characterId, sourceId: "sword", trait: "strength" as const, modifier: 2, label: "Sword" }),
      edges: [{ ...edge("feed", "disadvantage"), source: { id: "v", type: "transformation" as const, label: "Feed" } }],
    };
    const joined = applyRollBonus(attack, { edge: pressed.edges![0] }, pressed);
    expect(joined.edges).toHaveLength(2);
    expect(netRollEdge(joined.edges, joined.trait)).toBe("none");
  });

  it("is unavailable only for the cost it cannot apply", () => {
    const full = character({ stress: 6 });
    expect(() => press("ancestry.elf", "quick-reactions", "use-quick-reactions", full)).toThrow();
  });

  it("offers Strategic Approach's three options and gives advantage with the attack one", () => {
    const sheet = character();
    const cards = set([domainCard("domain.bone.strategic-approach", "loadout", "card")], "card", "main", "strategy-tokens", 1);
    const run = (alternativeId: string) =>
      executeCardAction({ character: sheet, cards, sourceInstanceId: "card", featureId: "main", actionId: "spend-strategy-token", alternativeId });
    const attack = run("advantage");
    expect(attack.cards[0].states["main.strategy-tokens"]).toMatchObject({ value: 0 });
    expect(attack.rollRequests[0]).toMatchObject({ bonusOnly: true, edges: [{ edge: "advantage" }] });
    const damage = run("damage");
    expect(damage.cards[0].states["main.strategy-tokens"]).toMatchObject({ value: 0 });
    expect(damage.rollRequests).toEqual([]);
    const empty = set(cards, "card", "main", "strategy-tokens", 0);
    expect(() =>
      executeCardAction({ character: sheet, cards: empty, sourceInstanceId: "card", featureId: "main", actionId: "spend-strategy-token", alternativeId: "advantage" }),
    ).toThrow();
  });
});
