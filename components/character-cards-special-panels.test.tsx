import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
// @vitest-environment jsdom

import { cleanup, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createRangerCompanionFixture,
  renderCharacterCardsPanel,
} from "@/components/test/character-sheet-fixtures";
import { getCard } from "@/lib/card-catalog";
import {
  createCharacterCardInstance,
  enterBeastform,
  executeBeastformFeatureAction,
} from "@/lib/card-runtime";

afterEach(cleanup);

const druidFixture = (level: number) => {
  const character = {
    ...createTestPlayerCharacter(),
  baseStats: {
      ...createTestPlayerCharacter().baseStats,
      level,
      maxStress: 10,
    },
    marked: {
      ...createTestPlayerCharacter().marked,
      hope: 6,
      stress: 0,
      armorSlots: 2,
    },
  };
  const card = createCharacterCardInstance({
    id: "druid",
    definitionId: "class.druid",
    location: { kind: "always" },
  });
  const resolved = getCard(card.definitionId, "en");
  if (!resolved) throw new Error("Missing Druid card");
  return { character, card, resolved };
};

describe("CharacterCardsPanel Beastform interactions", () => {
  it("enters and leaves Beastform with keyboard-operated commands", async () => {
    const { character, card, resolved } = druidFixture(1);
    const onEnterBeastform = vi.fn();
    const user = userEvent.setup();
    const selector = renderCharacterCardsPanel({
      character,
      cards: [card],
      resolvedCards: [resolved],
      onEnterBeastform,
      onLeaveBeastform: vi.fn(),
      onExecuteBeastformAction: vi.fn(),
    });
    // The Druid card opens the Beastform module; the module enters the form.
    const open = screen.getByRole("button", { name: /^Enter form/ });
    open.focus();
    await user.keyboard("{Enter}");
    const enter = within(screen.getByRole("dialog")).getByRole("button", {
      name: "Enter form",
    });
    enter.focus();
    await user.keyboard("{Enter}");
    expect(onEnterBeastform).toHaveBeenCalledWith(
      {
        definitionId: "beastform.agile-scout",
        sourceDefinitionIds: [],
        advantageIds: [],
        featureIds: [],
      },
      undefined,
    );
    selector.unmount();

    const active = enterBeastform({
      character,
      cards: [card],
      selection: {
        definitionId: "beastform.agile-scout",
        sourceDefinitionIds: [],
        advantageIds: [],
        featureIds: [],
      },
    });
    const onLeaveBeastform = vi.fn();
    renderCharacterCardsPanel({
      character: active.character,
      cards: active.cards,
      resolvedCards: [resolved],
      onEnterBeastform: vi.fn(),
      onLeaveBeastform,
      onExecuteBeastformAction: vi.fn(),
    });
    const leave = screen.getByRole("button", { name: "Leave Beastform" });
    leave.focus();
    await user.keyboard(" ");
    expect(onLeaveBeastform).toHaveBeenCalledOnce();
  });

  it("offers keyboard restoration for a consumed Beastform rest action", async () => {
    const { character, card, resolved } = druidFixture(2);
    const active = enterBeastform({
      character,
      cards: [card],
      selection: {
        definitionId: "beastform.winged-beast",
        sourceDefinitionIds: [],
        advantageIds: [],
        featureIds: [],
      },
    });
    const used = executeBeastformFeatureAction({
      character: active.character,
      cards: active.cards,
      featureId: "birds-eye-view",
      actionId: "birds-eye-view",
    });
    const onRestoreBeastformAction = vi.fn();
    const user = userEvent.setup();
    renderCharacterCardsPanel({
      character: used.character,
      cards: used.cards,
      resolvedCards: [resolved],
      onEnterBeastform: vi.fn(),
      onLeaveBeastform: vi.fn(),
      onExecuteBeastformAction: vi.fn(),
      onRestoreBeastformAction,
    });

    const restore = screen.getByRole("button", { name: /^Restore use/ });
    restore.focus();
    await user.keyboard("{Enter}");
    expect(onRestoreBeastformAction).toHaveBeenCalledWith(
      "birds-eye-view",
      "birds-eye-view",
    );
  });
});

describe("CharacterCardsPanel Ranger Companion interactions", () => {
  it("shows the build read-only and keeps Stress and availability corrections player-owned", async () => {
    const hydrated = createRangerCompanionFixture();
    const onCompanionChange = vi.fn();
    const user = userEvent.setup();
    renderCharacterCardsPanel({
      character: hydrated.character,
      cards: hydrated.cards,
      resolvedCards: hydrated.resolvedCards,
      companion: hydrated.companion,
      onCompanionChange,
      onCompanionAction: vi.fn(),
    });

    const panel = document.getElementById("ranger-companion")!;
    expect(within(panel).queryAllByRole("textbox")).toHaveLength(0);
    expect(
      within(panel).queryByRole("button", { name: /^(Add|Remove)\b/ }),
    ).toBeNull();
    expect(
      within(panel).queryByRole("combobox", {
        name: /Damage type|Intelligent target|Vicious branch/,
      }),
    ).toBeNull();
    expect(
      within(panel)
        .getByRole("link", { name: "Edit companion details" })
        .getAttribute("href"),
    ).toContain("section=companion");

    const stress = screen.getByRole("button", {
      name: "Mark a Companion Stress",
    });
    stress.focus();
    await user.keyboard("{Enter}");
    expect(onCompanionChange).toHaveBeenCalledWith(
      expect.objectContaining({ markedStress: 1, available: true }),
    );

    await user.click(
      screen.getByRole("button", {
        name: "Mark unavailable",
      }),
    );
    expect(onCompanionChange).toHaveBeenCalledWith(
      expect.objectContaining({
        markedStress: hydrated.companion?.maxStress,
        available: false,
      }),
    );
  });

  it("submits Bonded as a narrative Feature Roll without an HP prerequisite", async () => {
    const hydrated = createRangerCompanionFixture({
      training: [{ optionId: "bonded" }],
    });
    const onCompanionAction = vi.fn();
    const user = userEvent.setup();
    renderCharacterCardsPanel({
      character: {
        ...hydrated.character,
        marked: { ...hydrated.character.marked, hp: 0 },
      },
      cards: hydrated.cards,
      resolvedCards: hydrated.resolvedCards,
      companion: hydrated.companion,
      onCompanionChange: vi.fn(),
      onCompanionAction,
    });

    const bonded = screen.getByRole("button", {
      name: "Roll the d6s",
    });
    bonded.focus();
    await user.keyboard("{Enter}");
    expect(onCompanionAction).toHaveBeenCalledWith({ action: "bonded" });
  });

  const renderCompanion = (
    overrides: Parameters<typeof createRangerCompanionFixture>[0] = {},
  ) => {
    const hydrated = createRangerCompanionFixture(overrides);
    const onCompanionAction = vi.fn();
    renderCharacterCardsPanel({
      character: hydrated.character,
      cards: hydrated.cards,
      resolvedCards: hydrated.resolvedCards,
      companion: hydrated.companion,
      onCompanionChange: vi.fn(),
      onCompanionAction,
    });
    return {
      onCompanionAction,
      panel: document.getElementById("ranger-companion")!,
      experiences: hydrated.companion!.experiences,
    };
  };

  it("adds an Experience to the Command roll from its own row", async () => {
    const { panel, onCompanionAction, experiences } = renderCompanion({
      experiences: [
        { id: "companion-experience-1", name: "Scout" },
        { id: "companion-experience-2", name: "Guard" },
      ],
    });
    const block = within(panel).getByRole("region", {
      name: "Companion Experiences",
    });
    const user = userEvent.setup();
    // The Command lives in the Companion's action module, beside the attack.
    const action = within(panel).getByRole("region", { name: "Companion action" });
    expect(within(action).getByRole("region", { name: "Attack and damage" })).not.toBeNull();
    await user.click(within(action).getByRole("button", { name: "Command" }));
    expect(onCompanionAction).toHaveBeenLastCalledWith({ action: "command" });
    await user.click(
      within(block).getByRole("button", {
        name: "Command with Guard · 1 Hope",
      }),
    );
    expect(onCompanionAction).toHaveBeenLastCalledWith({
      action: "command",
      spendHopeForExperience: true,
      experienceId: experiences[1].id,
    });
    // No dropdown picks the Experience any more.
    expect(within(panel).queryByRole("combobox")).toBeNull();
  });

  it("is one small sheet: state, action, and training cards, with a phone selector", async () => {
    const { panel } = renderCompanion({
      training: [{ optionId: "aware" }, { optionId: "armored" }],
    });
    // State: profile, Stress, and Experiences. Action: Command and attack.
    for (const name of ["Companion profile", "Stress", "Companion Experiences", "Companion action"]) {
      expect(within(panel).getByRole("region", { name })).not.toBeNull();
    }
    const training = within(panel).getByRole("region", { name: /^Training 2\// });
    const cards = within(training).getAllByRole("article");
    // Cards follow the catalog's order, not the order they were taken in.
    expect(
      cards.map((card) => within(card).getByRole("heading").textContent).sort(),
    ).toEqual(["Armored", "Aware"]);
    expect(cards[0].textContent).toMatch(/1\/2$/);
    expect(
      within(training).getByRole("link", { name: "Edit companion details" }),
    ).not.toBeNull();

    // On a phone Experiences and Training share one place.
    const experiences = within(panel).getByRole("region", { name: "Companion Experiences" });
    const selector = within(panel).getByRole("group", { name: "Companion section" });
    expect(experiences.className).not.toContain("max-[900px]:hidden");
    expect(training.className).toContain("max-[900px]:!hidden");
    await userEvent.setup().click(within(selector).getByRole("button", { name: /^Training/ }));
    expect(experiences.className).toContain("max-[900px]:hidden");
    expect(training.className).not.toContain("max-[900px]:!hidden");
  });

  it("shows a control only under the training that performs it", () => {
    const { panel } = renderCompanion({
      training: [
        { optionId: "aware" },
        { optionId: "armored" },
        { optionId: "creature-comfort" },
      ],
    });
    const training = within(panel).getByRole("region", { name: /^Training/ });
    // Each training is a card; only the card of a mechanic carries its control.
    const buttonsOf = (name: string) =>
      within(within(training).getByRole("article", { name }))
        .queryAllByRole("button")
        .map((button) => button.textContent);
    expect(buttonsOf("Aware")).toEqual([]);
    expect(buttonsOf("Armored")).toEqual(["Mark an Armor Slot instead"]);
    expect(buttonsOf("Creature Comfort")).toEqual([
      "Gain a Hope",
      "Both clear a Stress",
    ]);
  });

  it("keeps an unusable control visible, disabled, with its reason", () => {
    const { panel } = renderCompanion({
      available: false,
      markedStress: 3,
      creatureComfortUsed: true,
      training: [{ optionId: "creature-comfort" }],
    });
    const attack = within(panel).getByRole("region", {
      name: "Attack and damage",
    });
    expect(
      within(attack).getByRole("button", { name: "Attack roll" }),
    ).toHaveProperty("disabled", true);
    // The reason is stated once, with the Command, in the same action module.
    const action = within(panel).getByRole("region", { name: "Companion action" });
    expect(within(action).getByRole("button", { name: "Command" })).toHaveProperty("disabled", true);
    expect(action.textContent).toContain("The companion is unavailable.");
    const training = within(panel).getByRole("region", { name: /^Training/ });
    expect(
      within(training).getByRole("button", { name: "Gain a Hope" }),
    ).toHaveProperty("disabled", true);
    expect(training.textContent).toContain("Already used this rest.");
    // The use stays correctable.
    expect(
      within(training).getByRole("button", { name: "Restore use" }),
    ).toHaveProperty("disabled", false);
  });
});
