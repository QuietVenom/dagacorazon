import { describe, expect, it } from "vitest";
import {
  executeCardAction,
  resolvePlayerCharacterStatsWithCards,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import { cardStateKey } from "@/lib/card-runtime/contracts";
import {
  alwaysCard,
  character,
  domainCard,
} from "@/lib/card-runtime-test-helpers";

/**
 * Resolved stats are the same for every roll and never fail to resolve
 * (`unified-roll-bonuses`, capability `sheet-roll-bonuses`).
 */

const withState = (
  card: CharacterCardInstance,
  featureId: string,
  stateId: string,
  state: CharacterCardInstance["states"][string],
): CharacterCardInstance => ({
  ...card,
  states: { ...card.states, [cardStateKey(featureId, stateId)]: state },
});

const instanceOf = (definitionId: string): CharacterCardInstance => {
  const definition = CARD_DEFINITIONS.find((card) => card.id === definitionId)!;
  return definition.family === "domain"
    ? domainCard(definitionId, "loadout")
    : alwaysCard(definitionId);
};

describe("stat resolution completes for every card", () => {
  it("resolves with Overwhelming Aura on, which sets Presence from the Spellcast trait", () => {
    const aura = withState(
      domainCard("domain.splendor.overwhelming-aura", "loadout", "aura"),
      "main",
      "aura-active",
      { kind: "toggle", value: true },
    );
    const sheet = character();
    const cards = [aura, alwaysCard("class.sorcerer")];
    const before = resolvePlayerCharacterStatsWithCards(sheet, [cards[1]]);
    const stats = resolvePlayerCharacterStatsWithCards(sheet, cards);
    expect(stats.presence.value).toBe(before.instinct.value);
  });

  it("resolves with each toggle and each mode of each catalog card on", () => {
    const failures: string[] = [];
    for (const definition of CARD_DEFINITIONS) {
      for (const feature of definition.features) {
        for (const state of feature.states) {
          const values =
            state.kind === "toggle"
              ? [{ kind: "toggle" as const, value: true }]
              : state.kind === "mode"
                ? state.options.map((value) => ({ kind: "mode" as const, value }))
                : [];
          for (const value of values) {
            try {
              resolvePlayerCharacterStatsWithCards(character(), [
                withState(instanceOf(definition.id), feature.id, state.id, value),
              ]);
            } catch (error) {
              if (error instanceof RangeError) {
                failures.push(`${definition.id} ${feature.id} ${state.id}`);
              }
            }
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });
});

describe("a card's roll uses the Proficiency the Sheet shows", () => {
  const boltBeaconDamage = (cards: CharacterCardInstance[]) =>
    executeCardAction({
      character: character({ proficiency: 2, hope: 3 }),
      cards: [domainCard("domain.splendor.bolt-beacon", "loadout", "bolt"), ...cards],
      sourceInstanceId: "bolt",
      featureId: "main",
      actionId: "damage-roll",
    }).rollRequests[0];

  it("rolls one more die with Deadly Focus on", () => {
    expect(boltBeaconDamage([]).dice).toHaveLength(2);
    const focus = withState(
      domainCard("domain.blade.deadly-focus", "loadout", "focus"),
      "main",
      "focused",
      { kind: "toggle", value: true },
    );
    expect(boltBeaconDamage([focus]).dice).toHaveLength(3);
  });
});
