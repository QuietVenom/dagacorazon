import { describe, expect, it } from "vitest";
import {
  assertValidCharacterCardCollection,
  countDomainCardsInLoadout,
  countDomainCardsTowardLoadoutLimit,
  createCharacterCardInstance,
  getActiveCardInstances,
} from "@/lib/card-runtime";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";

import {
  domainCard,
  codexCards,
  expectCardError,
} from "@/lib/card-runtime-test-helpers";

describe("character card locations", () => {
  it("allows only Domain Cards in loadout or vault", () => {
    expectCardError(
      () =>
        createCharacterCardInstance({
          id: "clank",
          definitionId: "ancestry.clank",
          location: { kind: "domain", zone: "loadout" },
        }),
      "invalid-card-location",
    );
    expectCardError(
      () =>
        createCharacterCardInstance({
          id: "rune-ward",
          definitionId: "domain.arcana.rune-ward",
          location: { kind: "always" },
        }),
      "invalid-card-location",
    );
  });

  it("keeps vault cards inactive and outside domain counts", () => {
    const cards = codexCards();
    expect(getActiveCardInstances(cards)).toHaveLength(4);
    expect(countDomainCardsInLoadout(cards, "Codex")).toBe(4);
    expect(countDomainCardsInLoadout(cards, "Arcana")).toBe(0);
  });

  it("enforces the normal five-card Domain loadout maximum", () => {
    const cards = [
      ...codexCards(),
      domainCard("domain.arcana.unleash-chaos", "loadout"),
      domainCard("domain.arcana.wall-walk", "loadout"),
    ];
    expectCardError(
      () => assertValidCharacterCardCollection(cards),
      "loadout-limit",
    );
  });

  it("applies Notorious Loadout policy without weakening the normal limit", () => {
    const normal = CARD_DEFINITIONS.filter(
      (definition) =>
        definition.family === "domain" &&
        definition.id !== "domain.grace.notorious",
    ).slice(0, 5).map((definition) => domainCard(definition.id, "loadout"));
    const cards = [
      ...normal,
      domainCard("domain.grace.notorious", "loadout", "notorious"),
    ];
    expect(() => assertValidCharacterCardCollection(cards)).not.toThrow();
    expect(countDomainCardsInLoadout(cards)).toBe(6);
    expect(countDomainCardsTowardLoadoutLimit(cards)).toBe(5);
    expectCardError(
      () =>
        createCharacterCardInstance({
          id: "vaulted-notorious",
          definitionId: "domain.grace.notorious",
          location: { kind: "domain", zone: "vault" },
        }),
      "invalid-card-location",
    );
  });
});

