import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { describe, expect, it } from "vitest";
import { type PlayerCharacterSheet } from "@/lib/player-character";
import {
  PlayerResourceError,
  applyPlayerResourceChange,
  getPlayerResourceError,
  isPlayerResourceOperation,
} from "@/lib/player-resource";

const character = (marked: Partial<PlayerCharacterSheet["marked"]> = {}) => ({
  ...createTestPlayerCharacter(),
  modifiers: [],
  marked: { ...createTestPlayerCharacter().marked, ...marked },
});

describe("player resource operations", () => {
  it("spends and gains Hope through one bounded rule", () => {
    const spent = applyPlayerResourceChange(character({ hope: 3 }), "hope", "spend", 2);
    expect(spent.marked.hope).toBe(1);
    expect(applyPlayerResourceChange(spent, "hope", "gain", 20).marked.hope).toBe(6);
  });

  it("marks and clears character-owned tracks without mutating the input", () => {
    const original = character({ stress: 1, hp: 2, armorSlots: 1 });
    const stressed = applyPlayerResourceChange(original, "stress", "mark", 2);
    const healed = applyPlayerResourceChange(stressed, "hp", "clear", 20);
    const armor = applyPlayerResourceChange(healed, "armorSlots", "mark", 1);
    expect(original.marked).toMatchObject({ stress: 1, hp: 2, armorSlots: 1 });
    expect(armor.marked).toMatchObject({ stress: 3, hp: 0, armorSlots: 2 });
  });

  it("uses resolved capacity and reports canonical failures", () => {
    const expanded = {
      ...character({ stress: 6 }),
      modifiers: [{
        id: "extra-stress",
        stat: "maxStress" as const,
        operation: "add" as const,
        value: 1,
        active: true,
        source: { id: "feature", type: "feature" as const, label: "Feature" },
      }],
    };
    expect(applyPlayerResourceChange(expanded, "stress", "mark", 1).marked.stress).toBe(7);
    expect(getPlayerResourceError(character({ hope: 1 }), "hope", "spend", 2)).toBe("insufficient-hope");
    expect(getPlayerResourceError(character({ stress: 6 }), "stress", "mark", 1)).toBe("stress-limit");
  });

  it("rejects unsupported resource and operation combinations", () => {
    expect(isPlayerResourceOperation("hope", "spend")).toBe(true);
    expect(isPlayerResourceOperation("stress", "clear")).toBe(true);
    expect(isPlayerResourceOperation("hope", "mark")).toBe(false);
    expect(() => applyPlayerResourceChange(character(), "hope", "mark", 1)).toThrow(
      new PlayerResourceError("invalid-state"),
    );
    expect(() => applyPlayerResourceChange(character(), "stress", "gain", 1)).toThrow(
      "invalid-state",
    );
  });
});
