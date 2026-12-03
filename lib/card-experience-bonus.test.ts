import { describe, expect, it } from "vitest";
import {
  mutateCardState,
  rearrangeDomainCardsForRest,
  recallDomainCard,
} from "@/lib/card-runtime";
import {
  addHomebrewDomainCard,
  removeHomebrewDomainCard,
} from "@/lib/player-character-homebrew";
import { migratePlayerCharacterRecord } from "@/lib/player-character-migration";
import {
  projectPlayerCharacterRecord,
  validatePlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  createTestPlayerCharacterDefinitions,
  createVouchedTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

const context = createTestPlayerCharacterDefinitions();
const MASTER = "domain.grace.master-of-the-craft";
const KEY = "main.experience-bonus";

const owned = () =>
  addHomebrewDomainCard(createVouchedTestPlayerCharacterRecord(), MASTER);

const choose = (
  record: PlayerCharacterRecord,
  instanceId: string,
  experienceIds: string[],
): PlayerCharacterRecord => {
  const { character } = projectPlayerCharacterRecord(record, "en", context);
  const cards = mutateCardState({
    character,
    cards: record.cards,
    instanceId,
    featureId: "main",
    stateId: "experience-bonus",
    operation: "set",
    value: experienceIds,
  });
  return validatePlayerCharacterRecord({ ...record, cards }, context);
};

const modifiers = (record: PlayerCharacterRecord) =>
  Object.fromEntries(
    projectPlayerCharacterRecord(record, "en", context).character.experiences.map(
      (experience) => [experience.id, experience.modifier],
    ),
  );

describe("Master of The Craft: a permanent Experience bonus chosen on the card", () => {
  it("stays in the Vault and grants nothing until Experiences are chosen", () => {
    const { record, instanceId } = owned();
    const card = record.cards.find((candidate) => candidate.id === instanceId)!;
    expect(card.location).toEqual({ kind: "domain", zone: "vault" });
    expect(card.states[KEY]).toEqual({ kind: "experienceBonus", experienceIds: [] });
    expect(modifiers(record)).toEqual(
      modifiers(createVouchedTestPlayerCharacterRecord()),
    );
  });

  it("adds +3 to one Experience or +2 to two, from the Vault", () => {
    const { record, instanceId } = owned();
    const before = modifiers(record);
    const [first, second] = record.experiences.map((experience) => experience.id);

    const one = modifiers(choose(record, instanceId, [first]));
    expect(one[first]).toBe(before[first] + 3);
    expect(one[second]).toBe(before[second]);

    const two = modifiers(choose(record, instanceId, [first, second]));
    expect(two[first]).toBe(before[first] + 2);
    expect(two[second]).toBe(before[second] + 2);
  });

  it("can be corrected, and stores the chosen IDs only, never a total", () => {
    const { record, instanceId } = owned();
    const before = modifiers(record);
    const [first, second] = record.experiences.map((experience) => experience.id);
    const corrected = choose(choose(record, instanceId, [first]), instanceId, [second]);

    expect(corrected.cards.find((card) => card.id === instanceId)!.states[KEY]).toEqual({
      kind: "experienceBonus",
      experienceIds: [second],
    });
    expect(corrected.experiences).toEqual(record.experiences);
    expect(modifiers(corrected)[first]).toBe(before[first]);
    expect(modifiers(corrected)[second]).toBe(before[second] + 3);
  });

  it("refuses a choice that is not one or two of the character's own Experiences", () => {
    const { record, instanceId } = owned();
    const [first, second] = record.experiences.map((experience) => experience.id);
    for (const invalid of [[], [first, first], [first, second, "third"], ["unknown"]]) {
      expect(() => choose(record, instanceId, invalid)).toThrow();
    }
  });

  it("stops granting when the card is removed and ignores an Experience that is gone", () => {
    const { record, instanceId } = owned();
    const before = modifiers(record);
    const [first, second] = record.experiences.map((experience) => experience.id);
    const chosen = choose(record, instanceId, [first, second]);

    expect(modifiers(removeHomebrewDomainCard(chosen, instanceId))).toEqual(before);

    // A chosen Experience that no longer exists: the rest of the choice stands.
    const stale = validatePlayerCharacterRecord(
      {
        ...chosen,
        cards: chosen.cards.map((card) =>
          card.id === instanceId
            ? {
                ...card,
                states: {
                  ...card.states,
                  [KEY]: { kind: "experienceBonus" as const, experienceIds: [first, "gone"] },
                },
              }
            : card,
        ),
      },
      context,
    );
    expect(modifiers(stale)[first]).toBe(before[first] + 2);
    expect(modifiers(stale)[second]).toBe(before[second]);
  });

  it("cannot be recalled or moved to the Loadout", () => {
    const { record, instanceId } = owned();
    const { character } = projectPlayerCharacterRecord(record, "en", context);
    expect(() =>
      recallDomainCard({ character, cards: record.cards, incomingInstanceId: instanceId }),
    ).toThrow();
    expect(() =>
      rearrangeDomainCardsForRest(record.cards, { [instanceId]: "loadout" }),
    ).toThrow();
  });

  it("gives a stored card written before this state its empty choice on read", () => {
    const { record, instanceId } = owned();
    const stored = {
      ...record,
      cards: record.cards.map((card) =>
        card.id === instanceId ? { ...card, states: {} } : card,
      ),
    };
    const { record: read } = migratePlayerCharacterRecord(stored);
    expect(read.cards.find((card) => card.id === instanceId)!.states[KEY]).toEqual({
      kind: "experienceBonus",
      experienceIds: [],
    });
  });
});
