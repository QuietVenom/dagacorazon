// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPlayerCharacterSheet } from "@/components/test/character-sheet-fixtures";
import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { alwaysCard, character, weapon } from "@/lib/card-runtime-test-helpers";
import { resolvePlayerCharacterStatsWithCards } from "@/lib/card-runtime";
import type { PlayerEquipmentItem } from "@/lib/player-character";
import { buildBreakdown } from "@/components/player-character-sheet/breakdown-module";

function breakdown(conditions: Array<"vulnerable"> = []) {
  const primary: PlayerEquipmentItem = {
    ...weapon(),
    id: "primary",
    name: "Dagger",
    range: "Melee",
    damage: "d8+1",
    damageType: "Physical",
    equippedSlot: "primary",
  };
  const secondary: PlayerEquipmentItem = {
    ...weapon(),
    id: "secondary",
    name: "Small Dagger",
    range: "Melee",
    equippedSlot: "secondary",
    effects: [
      {
        id: "paired-damage",
        kind: "stat",
        stat: "damageRolls",
        operation: "add",
        value: 2,
        scope: "primaryWeapon",
        withinRange: "Melee",
      },
    ],
  };
  const sheet = { ...character({ equipment: [primary, secondary] }), conditions };
  const cards = [alwaysCard("subclass.rogue.nightwalker.specialization")];
  const stats = resolvePlayerCharacterStatsWithCards(sheet, cards);
  const groups = buildBreakdown({
    language: "en",
    character: sheet,
    cards,
    stats,
    activeWeapons: [primary, secondary],
    activeBeastform: undefined,
  });
  const rows = groups.flatMap((group) => group.rows);
  return { groups, rows, level: sheet.baseStats.level };
}

describe("Sheet breakdown", () => {
  it("lists every group of derived numbers with a base for each stat", () => {
    const { groups, rows } = breakdown();
    expect(groups.map((group) => group.key)).toEqual([
      "defense",
      "resources",
      "traits",
      "rolls",
      "experiences",
    ]);
    const evasion = rows.find((row) => row.key === "evasion")!;
    expect(evasion.parts[0].label).toBe("Base value");
  });

  it("names the weapon that adds to another weapon's damage", () => {
    const { rows } = breakdown();
    const damage = rows.find((row) => row.key === "primary-damage")!;
    expect(damage.parts).toContainEqual({ label: "Small Dagger", value: "+2" });
    expect(damage.parts).toContainEqual({ label: "Dagger", value: "+1" });
    expect(damage.total.endsWith("+3")).toBe(true);
  });

  it("names the card and feature behind a conditional modifier", () => {
    const { rows, level } = breakdown(["vulnerable"]);
    const damage = rows.find((row) => row.key === "primary-damage")!;
    expect(damage.parts).toContainEqual({
      label: "Nightwalker — Specialization · Adrenaline",
      value: `+${level}`,
    });
    expect(breakdown().rows.find((row) => row.key === "primary-damage")!.parts).not.toContainEqual(
      expect.objectContaining({ label: expect.stringContaining("Adrenaline") }),
    );
  });
});

describe("Sheet breakdown module", () => {
  afterEach(cleanup);

  it("opens at the number that was pressed and lets the player change section", async () => {
    const user = userEvent.setup();
    renderPlayerCharacterSheet({ character: createTestPlayerCharacter() });
    await user.click(screen.getAllByRole("button", { name: /^Evasion \d+\. View breakdown/ })[0]);
    const dialog = screen.getByRole("dialog");
    // Evasion is in the Defense section, and its row is the one marked.
    expect(dialog.querySelector("[data-breakdown-group]")?.getAttribute("data-breakdown-group")).toBe("defense");
    expect(dialog.querySelector("[data-breakdown-target]")?.getAttribute("data-breakdown-row")).toBe("evasion");
    await user.click(within(dialog).getByRole("button", { name: /^Character traits/ }));
    expect(dialog.querySelector("[data-breakdown-group]")?.getAttribute("data-breakdown-group")).toBe("traits");
    expect(dialog.querySelector("[data-breakdown-target]")).toBeNull();
  });

  it("marks a scar from the Hope row and gives up the Hope held in that slot", async () => {
    const user = userEvent.setup();
    const onCharacterChange = vi.fn();
    const base = createTestPlayerCharacter();
    renderPlayerCharacterSheet({
      character: { ...base, marked: { ...base.marked, hope: 6 } },
      onCharacterChange,
    });
    await user.click(screen.getAllByRole("button", { name: /^Hope\. View breakdown/ })[0]);
    const dialog = screen.getByRole("dialog");
    expect(dialog.querySelector("[data-breakdown-target]")?.getAttribute("data-breakdown-row")).toBe("maxHope");
    await user.click(within(dialog).getByRole("button", { name: "Mark a scar" }));
    expect(onCharacterChange).toHaveBeenCalledTimes(1);
    const next = onCharacterChange.mock.calls[0][0];
    expect(next.scars).toBe(1);
    expect(next.marked.hope).toBe(5);
  });
});
