import { describe, expect, it } from "vitest";
import {
  acquireDomainCard,
  countDomainCardsTowardLoadoutLimit,
  completeLongRest,
  completeShortRest,
  recallDomainCard,
  rearrangeDomainCardsForRest,
} from "@/lib/card-runtime";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";

import {
  domainCard,
  character,
  touchedAction,
  expectCardError,
} from "@/lib/card-runtime-test-helpers";

describe("Domain Card ownership, Recall, and rest lifecycle", () => {
  const arcanaDefinitions = () =>
    CARD_DEFINITIONS.filter(
      (definition) =>
        definition.family === "domain" && definition.domain === "Arcana",
    );

  it("Recalls into space and into a full Loadout using the incoming cost", () => {
    const definitions = arcanaDefinitions();
    const cards = [
      domainCard(definitions[0].id, "loadout", "loadout-1"),
      domainCard(definitions[1].id, "vault", "incoming"),
    ];
    const incomingCost = definitions[1].family === "domain" ? definitions[1].recallCost : 0;
    const recalled = recallDomainCard({
      character: character({ stress: 0 }),
      cards,
      incomingInstanceId: "incoming",
    });
    expect(recalled.character.marked.stress).toBe(incomingCost);
    expect(recalled.cards.find((card) => card.id === "incoming")?.location).toEqual({
      kind: "domain",
      zone: "loadout",
    });

    const fullCards = [
      ...definitions.slice(0, 5).map((definition, index) =>
        domainCard(definition.id, "loadout", `full-${index}`),
      ),
      domainCard(definitions[5].id, "vault", "full-incoming"),
    ];
    const swapped = recallDomainCard({
      character: character({ stress: 0 }),
      cards: fullCards,
      incomingInstanceId: "full-incoming",
      outgoingInstanceId: "full-0",
    });
    expect(countDomainCardsTowardLoadoutLimit(swapped.cards)).toBe(5);
    expect(swapped.cards.find((card) => card.id === "full-0")?.location).toEqual({
      kind: "domain",
      zone: "vault",
    });
  });

  it("rearranges for free at rest start without refreshing usage", () => {
    const used = touchedAction("Arcana", "swap-duality-dice", {
      id: "duality-rest",
      kind: "dualityRoll",
      timing: "resolved",
      hopeDie: 1,
      fearDie: 2,
    });
    const moved = rearrangeDomainCardsForRest(used.cards, {});
    expectCardError(
      () => touchedAction("Arcana", "swap-duality-dice", {
        id: "duality-rest-2",
        kind: "dualityRoll",
        timing: "resolved",
        hopeDie: 1,
        fearDie: 2,
      }, { cards: moved }),
      "usage-exhausted",
    );
    expect(() => touchedAction("Arcana", "swap-duality-dice", {
      id: "duality-rest-3",
      kind: "dualityRoll",
      timing: "resolved",
      hopeDie: 1,
      fearDie: 2,
    }, { cards: completeShortRest(moved) })).not.toThrow();
  });

  it("acquires an eligible level-up card into Loadout for free", () => {
    const definition = arcanaDefinitions().find(
      (candidate) => candidate.family === "domain" && candidate.level === 1,
    );
    if (!definition) throw new Error("Missing level 1 Arcana card");
    const cards = acquireDomainCard({
      character: character({ stress: 0 }),
      cards: [],
      instanceId: "acquired",
      definitionId: definition.id,
      destination: "loadout",
    });
    expect(cards).toHaveLength(1);
    expect(cards[0].location).toEqual({ kind: "domain", zone: "loadout" });
    expect(character({ stress: 0 }).marked.stress).toBe(0);
  });

  it("refreshes per-rest and per-long-rest usage at the correct completion", () => {
    const used = touchedAction("Splendor", "substitute-damage", undefined);
    expectCardError(
      () => touchedAction("Splendor", "substitute-damage", undefined, { cards: completeShortRest(used.cards) }),
      "usage-exhausted",
    );
    expect(() => touchedAction("Splendor", "substitute-damage", undefined, { cards: completeLongRest(used.cards) })).not.toThrow();
  });
});


