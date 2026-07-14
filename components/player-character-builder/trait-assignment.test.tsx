import { describe, expect, it } from "vitest";
import {
  emptyManualTraitSlots,
  manualSlotsToTraits,
  traitsToManualSlots,
  updateManualTraitSlot,
} from "@/components/player-character-builder/trait-assignment";

describe("initial Trait assignment adapter", () => {
  it("reconstructs a complete distribution with a stable +1 order", () => {
    expect(
      traitsToManualSlots({
        agility: 2,
        strength: 0,
        finesse: 1,
        instinct: 1,
        presence: -1,
        knowledge: 0,
      }),
    ).toEqual({
      status: "valid",
      slots: {
        plusTwo: "agility",
        plusOneA: "finesse",
        plusOneB: "instinct",
        minusOne: "presence",
      },
    });
  });

  it("keeps partial nonzero assignments pending and derives zeros only at completion", () => {
    const partial = updateManualTraitSlot(
      emptyManualTraitSlots(),
      "plusTwo",
      "knowledge",
    );
    expect(manualSlotsToTraits(partial)).toEqual({
      agility: null,
      strength: null,
      finesse: null,
      instinct: null,
      presence: null,
      knowledge: 2,
    });

    const complete = {
      plusTwo: "knowledge",
      plusOneA: "instinct",
      plusOneB: "presence",
      minusOne: "agility",
    } as const;
    expect(manualSlotsToTraits(complete)).toEqual({
      agility: -1,
      strength: 0,
      finesse: 0,
      instinct: 1,
      presence: 1,
      knowledge: 2,
    });
  });

  it("rejects duplicate selections and flags legacy-invalid distributions", () => {
    expect(() =>
      manualSlotsToTraits({
        plusTwo: "agility",
        plusOneA: "agility",
        plusOneB: null,
        minusOne: null,
      }),
    ).toThrow("duplicate-manual-trait-assignment");
    expect(
      traitsToManualSlots({
        agility: 2,
        strength: 2,
        finesse: 1,
        instinct: 0,
        presence: -1,
        knowledge: 0,
      }).status,
    ).toBe("invalid");
  });
});
