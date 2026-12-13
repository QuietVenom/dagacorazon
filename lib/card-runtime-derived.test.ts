import { describe, expect, it } from "vitest";
import {
  countDomainCardsInLoadout,
  createCharacterCardInstance,
  deriveActiveCardModifiers,
  mutateCardState,
  resolvePlayerCharacterStatsWithCards,
  resolveWeaponAttackWithCards,
} from "@/lib/card-runtime";
import type { PlayerEquipmentItem } from "@/lib/player-character";

import {
  domainCard,
  touchedCards,
  weapon,
  character,
  expectCardError,
} from "@/lib/card-runtime-test-helpers";

describe("active card stat modifiers", () => {
  it("applies always-card modifiers without using the Domain loadout", () => {
    const card = createCharacterCardInstance({
      id: "elemental-origin",
      definitionId:
        "subclass.druid.warden-of-the-elements.foundation",
      location: { kind: "always" },
    });
    const cards = [
      {
        ...card,
        states: {
          ...card.states,
          "elemental-incarnation.channeling": {
            kind: "mode" as const,
            value: "earth",
          },
        },
      },
    ];
    const stats = resolvePlayerCharacterStatsWithCards(
      character({ proficiency: 3 }),
      cards,
    );
    expect(countDomainCardsInLoadout(cards)).toBe(0);
    expect(stats.majorThreshold.value).toBe(14);
    expect(stats.severeThreshold.value).toBe(20);
  });

  it("requires four matching Domain Cards and ignores Vault modifiers", () => {
    expect(
      resolvePlayerCharacterStatsWithCards(
        character(),
        touchedCards("Blade", 3),
      ).attackRolls.value,
    ).toBe(0);

    const active = touchedCards("Blade");
    expect(
      resolvePlayerCharacterStatsWithCards(character(), active).attackRolls
        .value,
    ).toBe(2);
    const vaulted = active.map((card) =>
      card.id === "blade-touched"
        ? { ...card, location: { kind: "domain", zone: "vault" } as const }
        : card,
    );
    expect(
      resolvePlayerCharacterStatsWithCards(character(), vaulted).attackRolls
        .value,
    ).toBe(0);
  });

  it("applies Blade-Touched to attacks and Severe Threshold", () => {
    const sheet = character();
    const cards = touchedCards("Blade");
    const stats = resolvePlayerCharacterStatsWithCards(sheet, cards);
    expect(stats.attackRolls.value).toBe(2);
    expect(stats.severeThreshold.value).toBe(21);
    expect(resolveWeaponAttackWithCards(sheet, cards, weapon()).attackBonus).toBe(
      3,
    );
  });

  it("applies the passive halves of Arcana, Bone, and Splendor", () => {
    const sheet = character();
    const arcana = resolvePlayerCharacterStatsWithCards(
      sheet,
      touchedCards("Arcana"),
    );
    expect(arcana.spellcastRolls.value).toBe(1);
    expect(arcana.attackRolls.value).toBe(0);
    expect(
      resolvePlayerCharacterStatsWithCards(sheet, touchedCards("Bone")).agility
        .value,
    ).toBe(2);
    expect(
      resolvePlayerCharacterStatsWithCards(sheet, touchedCards("Splendor"))
        .severeThreshold.value,
    ).toBe(20);
  });

  it("keeps Armor Score and Armor Slots synchronized and capped", () => {
    const armor: PlayerEquipmentItem = {
      id: "armor",
      name: "Armor",
      category: "Armor",
      equippedSlot: "armor",
      baseScore: 3,
      baseThresholds: "10 / 16",
      features: [],
      effects: [],
    };
    const sheet = { ...character(), equipment: [armor] };
    const cards = touchedCards("Valor");
    const stats = resolvePlayerCharacterStatsWithCards(sheet, cards);
    expect(stats.armorScore.value).toBe(4);
    expect(stats.armorSlots.value).toBe(4);

    const capped = resolvePlayerCharacterStatsWithCards(
      { ...sheet, equipment: [{ ...armor, baseScore: 12 }] },
      cards,
    );
    expect(capped.armorScore.value).toBe(12);
    expect(capped.armorSlots.value).toBe(12);
  });

  it("applies Sage-Touched only while Natural Environment is enabled", () => {
    const sheet = character();
    const cards = touchedCards("Sage");
    expect(
      resolvePlayerCharacterStatsWithCards(sheet, cards).spellcastRolls.value,
    ).toBe(0);

    const enabled = mutateCardState({ character: sheet, cards, instanceId: "sage-touched", featureId: "main", stateId: "natural-environment", operation: "set", value: true });
    expect(
      resolvePlayerCharacterStatsWithCards(sheet, enabled).spellcastRolls.value,
    ).toBe(2);
    expect(
      resolvePlayerCharacterStatsWithCards(
        sheet,
        enabled.map((card) =>
          card.id === "sage-touched"
            ? {
                ...card,
                location: { kind: "domain", zone: "vault" } as const,
              }
            : card,
        ),
      ).spellcastRolls.value,
    ).toBe(0);
    expect(cards.find((card) => card.id === "sage-touched")?.states).not.toEqual(
      enabled.find((card) => card.id === "sage-touched")?.states,
    );
  });

  it("executes existing set modifiers such as Bare Bones", () => {
    const cards = [
      domainCard("domain.valor.bare-bones", "loadout", "bare-bones"),
    ];
    const stats = resolvePlayerCharacterStatsWithCards(character(), cards);
    expect(stats.armorScore.value).toBe(2);
    expect(stats.armorSlots.value).toBe(2);
    const level = character().baseStats.level;
    expect(stats.majorThreshold.value).toBe(9 + level);
    expect(stats.severeThreshold.value).toBe(19 + level);
  });

  it("preserves deterministic traceability without mutating inputs", () => {
    const sheet = character();
    const cards = touchedCards("Blade");
    const originalModifiers = structuredClone(sheet.modifiers);
    const originalCards = structuredClone(cards);
    const modifiers = deriveActiveCardModifiers(sheet, cards);
    const stats = resolvePlayerCharacterStatsWithCards(sheet, cards);

    expect(modifiers[0]).toMatchObject({
      id: "blade-touched:main:attackrolls-bonus:attackRolls",
      priority: 40,
      source: {
        definitionId: "domain.blade.blade-touched",
        featureId: "main",
        mechanicId: "attackrolls-bonus",
      },
    });
    expect(stats.attackRolls.applied.map((modifier) => modifier.id)).toEqual([
      "blade-touched:main:attackrolls-bonus:attackRolls",
    ]);
    expect(sheet.modifiers).toEqual(originalModifiers);
    expect(cards).toEqual(originalCards);
  });

  it("combines card modifiers before existing Equipment modifiers", () => {
    const armor: PlayerEquipmentItem = {
      id: "channeling-armor",
      name: "Channeling Armor",
      category: "Armor",
      equippedSlot: "armor",
      baseScore: 3,
      features: [],
      effects: [
        {
          id: "channeling",
          kind: "stat",
          stat: "spellcastRolls",
          operation: "add",
          value: 1,
          scope: "character",
        },
      ],
    };
    const stats = resolvePlayerCharacterStatsWithCards(
      { ...character(), equipment: [armor] },
      touchedCards("Arcana"),
    );
    expect(stats.spellcastRolls.value).toBe(2);
    expect(stats.spellcastRolls.applied.map((modifier) => modifier.priority)).toEqual([
      40,
      50,
    ]);
  });

  it("rejects invalid toggle references", () => {
    expectCardError(
      () =>
        mutateCardState({ character: character(), cards: touchedCards("Sage"), instanceId: "sage-touched", featureId: "main", stateId: "missing-toggle", operation: "set", value: true }),
      "invalid-state",
    );
  });
});


