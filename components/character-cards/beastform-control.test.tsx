// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BeastformControl } from "@/components/character-cards/beastform-control";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";

afterEach(cleanup);

const druid = createCharacterCardInstance({
  id: "druid",
  definitionId: "class.druid",
  location: { kind: "always" },
});
const base = {
  language: "en" as const,
  character: createTestPlayerCharacter(),
  cards: [druid],
  onLeave: vi.fn(),
  onExecuteAction: vi.fn(),
};
const evolution = (trait: string) => ({
  name: "Evolution",
  rulesText: "Spend 3 Hope to transform into a Beastform without marking a Stress.",
  trait,
  options: ["none", "agility", "strength", "finesse", "instinct", "presence", "knowledge"],
  onTraitChange: vi.fn(),
});

describe("the Beastform module owns the Evolution trait", () => {
  it("offers Evolution with its official text and the trait only in the module", async () => {
    const user = userEvent.setup();
    const onEnter = vi.fn();
    render(<BeastformControl {...base} onEnter={onEnter} evolution={evolution("none")} />);
    expect(screen.queryByText(/Spend 3 Hope to transform/)).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Evolution trait" })).toBeNull();
    await user.click(screen.getByRole("radio", { name: /Evolution/ }));
    expect(screen.getByText(/Spend 3 Hope to transform/)).toBeTruthy();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Evolution trait" }),
      "strength",
    );
    await user.click(screen.getByRole("button", { name: "Enter form" }));
    expect(onEnter).toHaveBeenCalledWith(expect.anything(), "strength");
  });

  it("does not offer Evolution to a character without the feature", async () => {
    const user = userEvent.setup();
    const onEnter = vi.fn();
    render(<BeastformControl {...base} onEnter={onEnter} />);
    expect(screen.queryByRole("radio", { name: /Evolution/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Enter form" }));
    expect(onEnter).toHaveBeenCalledWith(expect.anything(), undefined);
  });

  it("describes the form picked in the list as its entry reads", async () => {
    const user = userEvent.setup();
    render(
      <BeastformControl
        {...base}
        character={{
          ...base.character,
          baseStats: { ...base.character.baseStats, level: 5 },
        }}
        onEnter={vi.fn()}
      />,
    );
    const description = () =>
      document.querySelector("[data-beastform-description]")?.textContent ?? "";
    expect(description()).toContain("(Fox, Mouse, Weasel, etc.)");
    expect(description()).toContain("Agility +1 | Evasion +2");
    expect(description()).toContain("Agility Melee d4 phy");
    expect(description()).toContain("Gain advantage on: deceive, locate, sneak");
    expect(description()).toContain("Fragile: When you take Major or greater damage");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Beastform" }),
      "beastform.legendary-hybrid",
    );
    expect(description()).toContain("Strength +2 | Evasion +3");
    expect(description()).toContain("Hybrid Features: To transform into this creature");
  });

  it("loads, saves, and removes a build kept on the character", async () => {
    const user = userEvent.setup();
    const onSaveFavorite = vi.fn();
    const onRemoveFavorite = vi.fn();
    const saved = {
      ...druid,
      states: {
        ...druid.states,
        "beastform.beastform": {
          kind: "beastform" as const,
          selection: null,
          favorites: [
            {
              name: "House cat",
              selection: {
                definitionId: "beastform.household-friend",
                sourceDefinitionIds: [],
                advantageIds: [],
                featureIds: [],
              },
            },
          ],
        },
      },
    };
    const onEnter = vi.fn();
    render(
      <BeastformControl
        {...base}
        cards={[saved]}
        onEnter={onEnter}
        onSaveFavorite={onSaveFavorite}
        onRemoveFavorite={onRemoveFavorite}
      />,
    );
    await user.click(screen.getByRole("button", { name: "House cat" }));
    expect(
      (screen.getByRole("combobox", { name: "Beastform" }) as HTMLSelectElement).value,
    ).toBe("beastform.household-friend");
    await user.click(screen.getByRole("button", { name: "Enter form" }));
    expect(onEnter).toHaveBeenCalledWith(
      expect.objectContaining({ definitionId: "beastform.household-friend" }),
      undefined,
    );
    await user.type(screen.getByRole("textbox", { name: "Build name" }), "Lap cat");
    await user.click(screen.getByRole("button", { name: "Save build" }));
    expect(onSaveFavorite).toHaveBeenCalledWith(
      "Lap cat",
      expect.objectContaining({ definitionId: "beastform.household-friend" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Remove saved build House cat" }),
    );
    expect(onRemoveFavorite).toHaveBeenCalledWith("House cat");
  });

  it("declares which states are changed away from the card face", () => {
    const controlled = CARD_DEFINITIONS.flatMap((definition) =>
      definition.features.flatMap((feature) =>
        feature.states.flatMap((state) =>
          state.control ? [`${definition.id}#${feature.id}.${state.id}=${state.control}`] : [],
        ),
      ),
    );
    expect(controlled).toEqual([
      "class.druid#hope-evolution.evolution-trait=beastform",
      "subclass.sorcerer.elemental-origin.mastery#transcendence.first-benefit=module",
      "subclass.sorcerer.elemental-origin.mastery#transcendence.second-benefit=module",
    ]);
  });
});
