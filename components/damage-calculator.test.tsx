// @vitest-environment jsdom

import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createPlayerCharacterSheetProps,
  renderPlayerCharacterSheet,
} from "@/components/test/character-sheet-fixtures";
import {
  resolvePlayerCharacterStats,
  type PlayerCharacterSheet,
} from "@/lib/player-character";

afterEach(cleanup);

const base = createPlayerCharacterSheetProps().character;
const stats = resolvePlayerCharacterStats(base);
const thresholds = {
  major: stats.majorThreshold.value,
  severe: stats.severeThreshold.value,
};
const withMarks = (
  marked: Partial<PlayerCharacterSheet["marked"]>,
): PlayerCharacterSheet => ({ ...base, marked: { ...base.marked, ...marked } });

/** Mounts the Sheet and opens the calculator from the thresholds bar. */
async function openCalculator(character: PlayerCharacterSheet = withMarks({ hp: 0, armorSlots: 0 })) {
  const user = userEvent.setup();
  const onCharacterChange = vi.fn();
  renderPlayerCharacterSheet({ character, onCharacterChange });
  const opener = screen.getAllByRole("button", { name: "Calculate damage" })[0];
  await user.click(opener);
  const calculator = within(screen.getByRole("dialog", { name: "Calculate damage" }));
  return {
    user,
    opener,
    calculator,
    onCharacterChange,
    field: calculator.getByRole("textbox", { name: "Damage taken" }),
    outcome: () => calculator.getByRole("region", { name: "Outcome" }).textContent,
    applied: (): PlayerCharacterSheet => onCharacterChange.mock.calls[0][0],
  };
}

describe("damage calculator", () => {
  it("has thresholds to test with", () => {
    expect(thresholds.major).toBeGreaterThan(1);
    expect(thresholds.severe).toBeGreaterThan(thresholds.major);
    expect(stats.armorSlots.value).toBeGreaterThan(0);
  });

  it("opens from the thresholds bar with the field focused, empty, and nothing to apply", async () => {
    const { field, calculator, outcome } = await openCalculator();

    expect(document.activeElement).toBe(field);
    expect((field as HTMLInputElement).value).toBe("");
    expect(outcome()).toBe("Enter the damage to see the outcome");
    expect(calculator.getByRole("button", { name: "Apply" }).getAttribute("aria-disabled")).toBe("true");
    expect(
      calculator.getAllByRole("switch").map((control) => control.getAttribute("aria-checked")),
    ).toEqual(["false", "false"]);
  });

  it("shows the outcome as the player types and turns the switches", async () => {
    const { user, field, calculator, outcome } = await openCalculator();

    await user.type(field, String(thresholds.major));
    expect(outcome()).toBe("Damage thresholdMajorHit Points to mark2");

    await user.click(calculator.getByRole("switch", { name: /^Resistance/ }));
    expect(outcome()).toBe(
      `Damage after resistance${Math.ceil(thresholds.major / 2)}Damage thresholdMinorHit Points to mark1`,
    );

    await user.click(calculator.getByRole("switch", { name: /^Mark an Armor Slot/ }));
    expect(outcome()).toContain("Damage thresholdNo damageHit Points to mark0Armor Slots to mark1");
  });

  it("takes whole numbers only", async () => {
    const { user, field } = await openCalculator();

    await user.type(field, "1a2.5-");

    expect((field as HTMLInputElement).value).toBe("125");
  });

  it("marks the Armor Slot and the Hit Points in one change, closes, and says what it marked", async () => {
    const before = withMarks({ hp: 1, armorSlots: 0 });
    const { user, field, calculator, opener, onCharacterChange, applied } =
      await openCalculator(before);

    await user.type(field, String(thresholds.severe));
    await user.click(calculator.getByRole("switch", { name: /^Mark an Armor Slot/ }));
    await user.click(calculator.getByRole("button", { name: "Apply" }));

    expect(onCharacterChange).toHaveBeenCalledOnce();
    expect(applied()).toEqual({
      ...before,
      marked: { ...before.marked, hp: 3, armorSlots: 1 },
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(screen.getByRole("status").textContent).toBe(
      "Hit Points marked: 2 · Armor Slots marked: 1",
    );
  });

  it("changes the character as the mark controls do, and nothing else", async () => {
    const before = withMarks({ hp: 0, armorSlots: 0 });
    const { user, field, calculator, applied } = await openCalculator(before);

    await user.type(field, "1");
    await user.click(calculator.getByRole("button", { name: "Apply" }));

    const { marked, ...rest } = applied();
    const { marked: markedBefore, ...restBefore } = before;
    expect(rest).toEqual(restBefore);
    expect(marked).toEqual({ ...markedBefore, hp: 1 });
  });

  it("marks the free Hit Points and says the rest is lost", async () => {
    const before = withMarks({ hp: stats.maxHp.value - 1 });
    const { user, field, calculator, outcome, applied } = await openCalculator(before);

    await user.type(field, String(thresholds.severe));
    expect(outcome()).toContain("Hit Points to mark1Only 1 free: the rest is lost");
    await user.click(calculator.getByRole("button", { name: "Apply" }));

    expect(applied().marked.hp).toBe(stats.maxHp.value);
    expect(screen.getByRole("status").textContent).toBe("Hit Points marked: 1");
  });

  it("says why the Armor Slot cannot be used when none is free", async () => {
    const { user, field, calculator, outcome } = await openCalculator(
      withMarks({ armorSlots: stats.armorSlots.value }),
    );
    const armorSlot = calculator.getByRole("switch", { name: /^Mark an Armor Slot/ });

    expect(armorSlot.getAttribute("aria-disabled")).toBe("true");
    expect(armorSlot.textContent).toContain("No Armor Slot is free");

    await user.type(field, String(thresholds.major));
    await user.click(armorSlot);

    expect(armorSlot.getAttribute("aria-checked")).toBe("false");
    expect(outcome()).toBe("Damage thresholdMajorHit Points to mark2");
  });

  it("applies nothing when there is nothing to mark", async () => {
    const { user, field, calculator, onCharacterChange } = await openCalculator();

    await user.type(field, "0");
    await user.click(calculator.getByRole("button", { name: "Apply" }));

    expect(onCharacterChange).not.toHaveBeenCalled();
    expect(calculator.getByRole("status").textContent).toBe("There is nothing to mark");
  });

  it("clears the field and the switches", async () => {
    const { user, field, calculator } = await openCalculator();
    await user.type(field, "12");
    await user.click(calculator.getByRole("switch", { name: /^Resistance/ }));

    await user.click(calculator.getByRole("button", { name: "Clear" }));

    expect((field as HTMLInputElement).value).toBe("");
    expect(calculator.getByRole("switch", { name: /^Resistance/ }).getAttribute("aria-checked")).toBe("false");
  });

  it("keeps nothing of the hit: it opens empty again", async () => {
    const { user, field, calculator, opener } = await openCalculator();
    await user.type(field, "1");
    await user.click(calculator.getByRole("switch", { name: /^Resistance/ }));
    await user.click(calculator.getByRole("button", { name: "Apply" }));

    await user.click(opener);

    const again = within(screen.getByRole("dialog", { name: "Calculate damage" }));
    expect((again.getByRole("textbox", { name: "Damage taken" }) as HTMLInputElement).value).toBe("");
    expect(again.getByRole("switch", { name: /^Resistance/ }).getAttribute("aria-checked")).toBe("false");
  });
});
