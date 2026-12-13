import { describe, expect, it } from "vitest";
import {
  applyCardLifecycleEvent,
  countDomainCardsInLoadout,
  countOwnedDomainCards,
  completeLongRest,
  completeShortRest,
  deriveActiveCardDamageProficiencyModifiers,
  deriveCardExperienceBonuses,
  executeCardAction,
  mutateCardState,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime";
import type { PlayerEquipmentItem } from "@/lib/player-character";

import {
  alwaysCard,
  domainCard,
  character,
  expectCardError,
} from "@/lib/card-runtime-test-helpers";

describe("curated Sage, Splendor, and Valor runtime", () => {
  it("counts unique owned Sage cards across Loadout and Vault and resets Fane on Long Rest", () => {
    const fane = domainCard("domain.sage.fane-of-the-wilds", "loadout", "fane");
    const cards = [
      fane,
      domainCard("domain.sage.forager", "vault", "forager"),
      domainCard("domain.sage.tempest", "loadout", "tempest"),
      domainCard("domain.valor.unbreakable", "vault", "unbreakable"),
    ];
    expect(countOwnedDomainCards(cards, "Sage")).toBe(3);
    expect(countDomainCardsInLoadout(cards, "Sage")).toBe(2);

    const rested = applyCardLifecycleEvent(cards, "longRest", {
      character: character(),
    });
    expect(rested[0].states["main.current-tokens"]).toEqual({
      kind: "tokens",
      value: 3,
    });

    const moved = rested.map((card) =>
      card.id === "tempest"
        ? {
            ...card,
            location: { kind: "domain", zone: "vault" } as const,
          }
        : card,
    );
    expect(countOwnedDomainCards(moved, "Sage")).toBe(3);
    expect(countDomainCardsInLoadout(moved, "Sage")).toBe(1);
  });

  it("reads the Channeling element of the Foundation for Elemental Dominion", () => {
    const foundation = alwaysCard("subclass.druid.warden-of-the-elements.foundation", "foundation");
    const mastery = alwaysCard("subclass.druid.warden-of-the-elements.mastery", "mastery");
    const channeling = (value: string) => [
      {
        ...foundation,
        states: {
          ...foundation.states,
          "elemental-incarnation.channeling": { kind: "mode" as const, value },
        },
      },
      mastery,
    ];
    const evasion = (value: string) =>
      resolvePlayerCharacterStatsWithCards(character(), channeling(value)).evasion.value;
    const damageProficiency = (value: string) =>
      deriveActiveCardDamageProficiencyModifiers(character(), channeling(value)).reduce(
        (total, modifier) => total + modifier.value,
        0,
      );
    expect(evasion("air")).toBe(evasion("none") + 1);
    expect(evasion("fire")).toBe(evasion("none"));
    expect(damageProficiency("fire")).toBe(1);
    expect(damageProficiency("air")).toBe(0);
  });

  it("gives Clank's Purposeful Design +1 to the one chosen Experience", () => {
    const clank = alwaysCard("ancestry.clank", "clank");
    const chosen = {
      ...clank,
      states: {
        ...clank.states,
        "purposeful-design.experience-bonus": { kind: "experienceBonus" as const, experienceIds: ["experience-1"] },
      },
    };
    expect(deriveCardExperienceBonuses([clank])).toEqual([]);
    expect(deriveCardExperienceBonuses([chosen]).map((entry) => [entry.experienceId, entry.bonus])).toEqual([
      ["experience-1", 1],
    ]);
  });

  it("adds Shadowhunter's Evasion only while its manual switch is on", () => {
    const off = domainCard("domain.midnight.shadowhunter", "loadout", "shadowhunter");
    const on = {
      ...off,
      states: { ...off.states, "main.in-shadow": { kind: "toggle" as const, value: true } },
    };
    const base = resolvePlayerCharacterStatsWithCards(character(), [off]).evasion.value;
    expect(resolvePlayerCharacterStatsWithCards(character(), [on]).evasion.value).toBe(base + 1);
    // Nothing turns it on but the player.
    expect(off.states["main.in-shadow"]).toEqual({ kind: "toggle", value: false });
  });

  it("adds Deadly Focus's Proficiency only while its switch is on", () => {
    const off = domainCard("domain.blade.deadly-focus", "loadout", "deadly-focus");
    const on = {
      ...off,
      states: { ...off.states, "main.focused": { kind: "toggle" as const, value: true } },
    };
    const base = resolvePlayerCharacterStatsWithCards(character(), [off]).proficiency.value;
    expect(resolvePlayerCharacterStatsWithCards(character(), [on]).proficiency.value).toBe(base + 1);
  });

  it("applies Bare Bones only while Armor is unequipped", () => {
    const bareBones = domainCard("domain.valor.bare-bones", "loadout", "bare-bones");
    const unarmored = resolvePlayerCharacterStatsWithCards(character(), [bareBones]);
    expect(unarmored.armorScore.value).toBe(2);
    // Tier 1 base thresholds 9 / 19, plus the Level.
    const level = character().baseStats.level;
    expect(unarmored.majorThreshold.value).toBe(9 + level);
    expect(unarmored.severeThreshold.value).toBe(19 + level);

    const armor: PlayerEquipmentItem = {
      id: "armor",
      name: "Armor",
      category: "Armor",
      equippedSlot: "armor",
      baseScore: 4,
      baseThresholds: "11 / 17",
      features: [],
      effects: [],
    };
    const armored = resolvePlayerCharacterStatsWithCards(
      character({ equipment: [armor] }),
      [bareBones],
    );
    expect(armored.armorScore.value).toBe(4);
    expect(armored.majorThreshold.value).toBe(12);
    expect(armored.severeThreshold.value).toBe(18);
  });

  it("scopes Voice of Reason to Proficiency-derived Damage Rolls with source provenance", () => {
    const voice = domainCard("domain.splendor.voice-of-reason", "loadout", "voice");
    const bolt = domainCard("domain.splendor.bolt-beacon", "loadout", "bolt");
    const tempest = domainCard("domain.sage.tempest", "loadout", "tempest");
    const armor = domainCard("domain.valor.unyielding-armor", "loadout", "unyielding");
    const stressed = character({ stress: 6, proficiency: 3 });
    const cards = [voice, bolt, tempest, armor];

    expect(deriveActiveCardDamageProficiencyModifiers(stressed, cards)).toEqual([
      expect.objectContaining({
        value: 1,
        source: expect.objectContaining({
          definitionId: "domain.splendor.voice-of-reason",
          mechanicId: "damage-proficiency-bonus",
        }),
      }),
    ]);

    const boltRoll = executeCardAction({
      character: stressed,
      cards,
      sourceInstanceId: "bolt",
      featureId: "main",
      actionId: "damage-roll",
    }).rollRequests[0];
    expect(boltRoll.dice).toHaveLength(4);
    expect(boltRoll.additionalDiceSources).toEqual([
      expect.objectContaining({
        definitionId: "domain.splendor.voice-of-reason",
      }),
    ]);

    const tempestRoll = executeCardAction({
      character: stressed,
      cards,
      sourceInstanceId: "tempest",
      featureId: "main",
      actionId: "blizzard-damage-roll",
    }).rollRequests[0];
    expect(tempestRoll.dice).toHaveLength(2);
    expect(tempestRoll.additionalDiceSources).toBeUndefined();

    const featureRoll = executeCardAction({
      character: stressed,
      cards,
      sourceInstanceId: "unyielding",
      featureId: "main",
      actionId: "armor-check",
    }).rollRequests[0];
    expect(featureRoll.dice).toHaveLength(3);
    expect(featureRoll.additionalDiceSources).toBeUndefined();

    expect(
      deriveActiveCardDamageProficiencyModifiers(
        character({ stress: 5, proficiency: 3 }),
        cards,
      ),
    ).toEqual([]);
  });

  it("keeps Full Surge mode and Long Rest use independently correctable", () => {
    const surge = domainCard("domain.valor.full-surge", "loadout", "full-surge");
    const activated = executeCardAction({
      character: character({ stress: 0 }),
      cards: [surge],
      sourceInstanceId: "full-surge",
      featureId: "main",
      actionId: "activate-full-surge",
    });
    expect(activated.character.marked.stress).toBe(3);
    expect(activated.cards[0].states["main.full-surge-active"]).toEqual({
      kind: "toggle",
      value: true,
    });
    expect(activated.cards[0].states["main.full-surge-use"]).toEqual({
      kind: "usage",
      used: 1,
    });
    expect(
      resolvePlayerCharacterStatsWithCards(
        activated.character,
        activated.cards,
      ).strength.value,
    ).toBe(character().baseStats.strength + 2);

    const shortRested = completeShortRest(
      activated.cards,
      activated.character,
    );
    expect(shortRested[0].states["main.full-surge-active"]).toEqual({
      kind: "toggle",
      value: false,
    });
    expect(shortRested[0].states["main.full-surge-use"]).toEqual({
      kind: "usage",
      used: 1,
    });

    const corrected = mutateCardState({
      character: activated.character,
      cards: shortRested,
      instanceId: "full-surge",
      featureId: "main",
      stateId: "full-surge-active",
      operation: "set",
      value: true,
    });
    expect(corrected[0].states["main.full-surge-use"]).toEqual({
      kind: "usage",
      used: 1,
    });
    expect(
      completeLongRest(corrected, activated.character)[0].states[
        "main.full-surge-use"
      ],
    ).toEqual({ kind: "usage", used: 0 });
  });

  it("keeps Smite correction separate from its rest use and bounds Restoration tokens", () => {
    const smite = domainCard("domain.splendor.smite", "loadout", "smite");
    const charged = executeCardAction({
      character: character({ hope: 6 }),
      cards: [smite],
      sourceInstanceId: "smite",
      featureId: "main",
      actionId: "charge-smite",
    });
    expect(charged.character.marked.hope).toBe(3);
    expect(charged.cards[0].states["main.charged"]).toEqual({
      kind: "toggle",
      value: true,
    });
    expect(charged.cards[0].states["main.smite-use"]).toEqual({
      kind: "usage",
      used: 1,
    });
    const corrected = mutateCardState({
      character: charged.character,
      cards: charged.cards,
      instanceId: "smite",
      featureId: "main",
      stateId: "charged",
      operation: "set",
      value: false,
    });
    expect(corrected[0].states["main.smite-use"]).toEqual({
      kind: "usage",
      used: 1,
    });
    expect(completeShortRest(corrected, charged.character)[0].states[
      "main.smite-use"
    ]).toEqual({ kind: "usage", used: 0 });

    const restoration = domainCard(
      "domain.splendor.restoration",
      "loadout",
      "restoration",
    );
    const filled = applyCardLifecycleEvent([restoration], "longRest", {
      character: character(),
    });
    expect(filled[0].states["main.restoration-tokens"]).toEqual({
      kind: "tokens",
      value: 2,
    });
    const spent = executeCardAction({
      character: character(),
      cards: filled,
      sourceInstanceId: "restoration",
      featureId: "main",
      actionId: "spend-tokens",
      inputs: { tokens: 2 },
    });
    expect(spent.cards[0].states["main.restoration-tokens"]).toEqual({
      kind: "tokens",
      value: 0,
    });
    expectCardError(
      () => mutateCardState({
        character: character(),
        cards: filled,
        instanceId: "restoration",
        featureId: "main",
        stateId: "restoration-tokens",
        operation: "increment",
      }),
      "invalid-state",
    );
  });
});


