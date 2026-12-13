import { describe, expect, it } from "vitest";
import { createCharacterCardInstance, createMixedAncestryCardInstance } from "@/lib/card-runtime";
import { migratePlayerCharacterRecord } from "@/lib/player-character-migration";
import { planCharacterImport } from "@/lib/player-character-transfer";
import { upgradePlayerCharacterRecord } from "@/lib/player-character-record-upgrade";
import { createVouchedTestPlayerCharacterRecord as createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";

/**
 * A card definition can gain a state after a character was saved. The saved
 * character must open and import as if nothing happened: this broke when
 * Celestial Trance gained its Trance toggle and characters with that feature
 * were reported as damaged.
 */
describe("a saved character whose card gained a state", () => {
  /** A record saved before `stateKey` existed on one of its cards. */
  const savedBefore = () => {
    const record = structuredClone(createTestPlayerCharacterRecord());
    const card = record.cards.find(
      (candidate) => Object.keys(candidate.states).length > 0,
    );
    if (!card) throw new Error("The test record has no card with state");
    const [stateKey, ...kept] = Object.keys(card.states);
    const original = structuredClone(card.states);
    delete card.states[stateKey];
    return { record, cardId: card.id, stateKey, kept, original };
  };

  it("opens with the new state at its initial value and keeps the rest", () => {
    const { record, cardId, stateKey, kept, original } = savedBefore();
    const result = migratePlayerCharacterRecord(record);
    const card = result.record.cards.find((item) => item.id === cardId)!;
    expect(result.migrated).toBe(true);
    expect(card.states[stateKey]).toBeDefined();
    for (const key of kept) expect(card.states[key]).toEqual(original[key]);
  });

  it("imports without asking the player to accept any repair", () => {
    const { record } = savedBefore();
    expect(planCharacterImport(record).report).toEqual([]);
  });

  it("leaves an up-to-date record untouched", () => {
    const record = createTestPlayerCharacterRecord();
    expect(migratePlayerCharacterRecord(record).migrated).toBe(false);
  });

  it("covers a Mixed Ancestry that takes the Elf's Celestial Trance", () => {
    const record = structuredClone(createTestPlayerCharacterRecord());
    const ancestryId = record.creation.ancestry?.cardInstanceId;
    const index = record.cards.findIndex((card) => card.id === ancestryId);
    const mixed = createMixedAncestryCardInstance({
      id: record.cards[index].id,
      topDefinitionId: "ancestry.dwarf",
      bottomDefinitionId: "ancestry.elf",
      name: "Elvish Dwarf",
    });
    // As it was saved before the Trance toggle existed.
    record.cards[index] = { ...mixed, states: {} };
    const upgraded = upgradePlayerCharacterRecord(record) as typeof record;
    expect(upgraded.cards[index].states["celestial-trance.trance"]).toEqual({
      kind: "toggle",
      value: false,
    });
  });

  it("covers a Halfling saved before Luckbringer had its per-session use", () => {
    const record = structuredClone(createTestPlayerCharacterRecord());
    const ancestryId = record.creation.ancestry?.cardInstanceId;
    const index = record.cards.findIndex((card) => card.id === ancestryId);
    record.cards[index] = {
      ...createCharacterCardInstance({
        id: record.cards[index].id,
        definitionId: "ancestry.halfling",
        location: record.cards[index].location,
      }),
      states: {},
    };
    const upgraded = upgradePlayerCharacterRecord(record) as typeof record;
    expect(upgraded.cards[index].states["luckbringer.luckbringer-use"]).toEqual({
      kind: "usage",
      used: 0,
    });
    expect(planCharacterImport(record).report).toEqual([]);
  });

  it("drops a state the card stopped declaring, and keeps the others", () => {
    const { record, cardId } = savedBefore();
    const card = record.cards.find((item) => item.id === cardId)!;
    const before = structuredClone(card.states);
    // As Adrenaline's own Vulnerable toggle, before it became a condition.
    card.states["retired-feature.retired-state"] = { kind: "toggle", value: true };
    const upgraded = upgradePlayerCharacterRecord(record) as typeof record;
    const states = upgraded.cards.find((item) => item.id === cardId)!.states;
    expect(states["retired-feature.retired-state"]).toBeUndefined();
    expect(states).toMatchObject(before);
    expect(planCharacterImport(record).report).toEqual([]);
  });

  it("still reports a state whose stored value is wrong", () => {
    const { record, cardId, kept, original } = savedBefore();
    const card = record.cards.find((item) => item.id === cardId)!;
    const key = kept[0] ?? Object.keys(original)[0];
    card.states[key] = { kind: "textNote", value: 42 } as never;
    expect(() => migratePlayerCharacterRecord(record)).toThrow(
      "invalid-character-card-state",
    );
  });
});
