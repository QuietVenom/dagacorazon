// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ManageDomainLoadoutButton } from "@/components/domain-loadout/manager";
import {
  RestModule,
  type RestView,
} from "@/components/player-character-sheet/rest-module";
import { mutateCardState, type CharacterCardInstance } from "@/lib/card-runtime";
import {
  alwaysCard,
  character,
  domainCard,
} from "@/lib/card-runtime-test-helpers";
import type { Language } from "@/lib/i18n-core";

afterEach(cleanup);

type ModuleProps = ComponentProps<typeof RestModule>;

function Harness({
  initialView = null,
  ...props
}: Partial<ModuleProps> & { initialView?: RestView | null }) {
  const [view, setView] = useState<RestView | null>(initialView);
  return (
    <RestModule
      language="en"
      character={character()}
      cards={[]}
      companion={null}
      onConfirmRest={vi.fn()}
      onSessionEvent={vi.fn()}
      onStateChange={vi.fn()}
      {...props}
      view={view}
      onViewChange={setView}
    />
  );
}

const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "Rest" }));
  return screen.getByRole("dialog", { name: "Rest and session" });
};

const spent = (
  card: CharacterCardInstance,
  featureId: string,
  stateId: string,
): CharacterCardInstance => ({
  ...card,
  states: {
    ...card.states,
    [`${featureId}.${stateId}`]: { kind: "usage", used: 1 },
  },
});

describe("the rest module", () => {
  it("opens from the Rest control, changes nothing when closed, and returns focus", async () => {
    const user = userEvent.setup();
    const onConfirmRest = vi.fn();
    const onSessionEvent = vi.fn();
    const onStateChange = vi.fn();
    render(
      <Harness
        onConfirmRest={onConfirmRest}
        onSessionEvent={onSessionEvent}
        onStateChange={onStateChange}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    const dialog = await open(user);
    const views = within(dialog).getByRole("group", { name: "Rest or session" });
    expect(
      within(views)
        .getAllByRole("button")
        .map((button) => `${button.textContent}:${button.getAttribute("aria-pressed")}`),
    ).toEqual(["Short Rest:true", "Long Rest:false", "Session:false"]);

    await user.selectOptions(
      within(dialog).getByLabelText("Move 1"),
      "Prepare",
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Rest" }),
    );
    expect(onConfirmRest).not.toHaveBeenCalled();
    expect(onSessionEvent).not.toHaveBeenCalled();
    expect(onStateChange).not.toHaveBeenCalled();
  });

  it("shows what the rest will change and confirms the moves as one rest", async () => {
    const user = userEvent.setup();
    const onConfirmRest = vi.fn();
    render(
      <Harness
        character={character({ stress: 4, hope: 2 })}
        cards={[
          spent(alwaysCard("ancestry.goblin", "goblin"), "danger-sense", "danger-sense-use"),
        ]}
        onConfirmRest={onConfirmRest}
      />,
    );
    const dialog = await open(user);
    await user.selectOptions(within(dialog).getByLabelText("Move 1"), "Clear Stress");
    await user.type(within(dialog).getByLabelText("Move 1 · Amount"), "3");
    await user.selectOptions(within(dialog).getByLabelText("Move 2"), "Prepare");

    const summary = within(dialog).getByRole("heading", {
      name: "This rest will change",
    }).parentElement!;
    expect(
      within(summary)
        .getAllByRole("listitem")
        .map((item) => item.textContent?.replace("·", "").trim()),
    ).toEqual([
      "Stress: 4 → 1",
      "Hope: 2 → 3",
      "Goblin · Danger Sense: use refreshed",
    ]);

    await user.click(
      within(dialog).getByRole("button", { name: "Complete Short Rest" }),
    );
    expect(onConfirmRest).toHaveBeenCalledWith({
      kind: "short",
      moves: [{ move: "clear-stress", amount: 3 }, { move: "prepare" }],
      refresh: true,
    });
  });

  it("refuses an amount outside the range, with its reason", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const dialog = await open(user);
    await user.selectOptions(within(dialog).getByLabelText("Move 1"), "Tend to Wounds");
    const confirm = within(dialog).getByRole("button", {
      name: "Complete Short Rest",
    });
    // Nothing typed yet, then a number above 4 + Tier.
    expect(confirm).toHaveProperty("disabled", true);
    await user.type(within(dialog).getByLabelText("Move 1 · Amount"), "9");
    expect(confirm).toHaveProperty("disabled", true);
    expect(dialog.textContent).toContain("Enter an amount from 1 to 5.");
    expect(dialog.textContent).toContain("Roll 1d4 + 1 and enter the result (1 to 5).");
    await user.clear(within(dialog).getByLabelText("Move 1 · Amount"));
    await user.type(within(dialog).getByLabelText("Move 1 · Amount"), "4");
    expect(confirm).toHaveProperty("disabled", false);
  });

  it("asks the dice interface for 1d4 + Tier and leaves the amount to the player", async () => {
    const user = userEvent.setup();
    const onRollDowntime = vi.fn();
    render(<Harness onRollDowntime={onRollDowntime} />);
    const dialog = await open(user);
    await user.selectOptions(within(dialog).getByLabelText("Move 1"), "Clear Stress");
    await user.click(within(dialog).getByRole("button", { name: "Roll 1d4 + 1" }));
    expect(onRollDowntime).toHaveBeenCalledTimes(1);
    // The roll never fills the field.
    expect(
      (within(dialog).getByLabelText("Move 1 · Amount") as HTMLInputElement).value,
    ).toBe("");
  });

  it("says when a move changes nothing on this sheet", async () => {
    const user = userEvent.setup();
    render(<Harness character={character({ hp: 3 })} />);
    const dialog = await open(user);
    await user.selectOptions(within(dialog).getByLabelText("Move 1"), "Tend to Wounds");
    await user.type(within(dialog).getByLabelText("Move 1 · Amount"), "2");
    expect(dialog.textContent).not.toContain("Changes nothing on this sheet.");
    await user.click(within(dialog).getByRole("radio", { name: "An ally" }));
    expect(dialog.textContent).toContain("Changes nothing on this sheet.");
    expect(dialog.textContent).toContain("This rest changes nothing.");
  });

  it("offers the Long Rest moves on a Short Rest as a second choice, and its own on a Long Rest", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const dialog = await open(user);
    const group = within(within(dialog).getByLabelText("Move 1")).getByRole(
      "group",
      { name: "Use a Long Rest move" },
    );
    expect(
      within(group)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual([
      "Tend to All Wounds",
      "Clear All Stress",
      "Repair All Armor",
      "Work on a Project",
    ]);

    await user.click(within(dialog).getByRole("button", { name: "Long Rest" }));
    expect(
      within(within(dialog).getByLabelText("Move 1"))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual([
      "No move",
      "Tend to All Wounds",
      "Clear All Stress",
      "Repair All Armor",
      "Prepare",
      "Work on a Project",
      "Other",
    ]);
    expect(
      within(dialog).getByRole("button", { name: "Complete Long Rest" }),
    ).not.toBeNull();
  });

  it("adds moves by hand, never more than four", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const dialog = await open(user);
    const rows = () => within(dialog).getAllByLabelText(/^Move \d$/).length;
    expect(rows()).toBe(2);
    await user.click(within(dialog).getByRole("button", { name: "+ Add a move" }));
    await user.click(within(dialog).getByRole("button", { name: "+ Add a move" }));
    expect(rows()).toBe(4);
    expect(within(dialog).queryByRole("button", { name: "+ Add a move" })).toBeNull();
    await user.click(
      within(dialog).getByRole("button", { name: "Remove the added move" }),
    );
    expect(rows()).toBe(3);
  });

  it("adds a move when the Elf's trance is on, from the card or from the rest", async () => {
    const user = userEvent.setup();
    const elf = alwaysCard("ancestry.elf", "elf");
    const onStateChange = vi.fn();
    const view = render(<Harness cards={[elf]} onStateChange={onStateChange} />);
    let dialog = await open(user);
    expect(within(dialog).getAllByLabelText(/^Move \d$/)).toHaveLength(2);
    expect(dialog.textContent).toContain("Celestial Trance");
    const trance = within(dialog).getByRole("switch", {
      name: "Adds a move to this rest",
    });
    expect(trance.getAttribute("aria-checked")).toBe("false");
    await user.click(trance);
    expect(onStateChange).toHaveBeenCalledWith(
      "elf",
      "celestial-trance",
      "trance",
      "set",
      true,
    );

    // The owner stores the toggle; with it on, the rest has a third move.
    view.unmount();
    const inTrance = mutateCardState({
      character: character(),
      cards: [elf],
      instanceId: "elf",
      featureId: "celestial-trance",
      stateId: "trance",
      operation: "set",
      value: true,
    });
    render(<Harness cards={inTrance} />);
    dialog = await open(user);
    expect(within(dialog).getAllByLabelText(/^Move \d$/)).toHaveLength(3);
  });

  it("shows a card's reminder with the move it concerns", async () => {
    const user = userEvent.setup();
    render(
      <Harness cards={[domainCard("domain.valor.armorer", "loadout", "armorer")]} />,
    );
    const dialog = await open(user);
    expect(dialog.textContent).not.toContain("Armorer");
    await user.selectOptions(within(dialog).getByLabelText("Move 1"), "Repair Armor");
    expect(dialog.textContent).toContain("Armorer");
    expect(dialog.textContent).toContain("your allies also clear an Armor Slot");
  });

  it("previews and runs session and scene events", async () => {
    const user = userEvent.setup();
    const onSessionEvent = vi.fn();
    render(
      <Harness
        character={character({ hope: 2 })}
        cards={[
          alwaysCard("ancestry.halfling", "halfling"),
          alwaysCard("class.seraph", "seraph"),
        ]}
        onSessionEvent={onSessionEvent}
      />,
    );
    const dialog = await open(user);
    await user.click(within(dialog).getByRole("button", { name: "Session" }));
    expect(dialog.textContent).toContain("Hope: 2 → 3");
    expect(dialog.textContent).toContain("dice will be rolled");
    await user.click(within(dialog).getByRole("button", { name: "Start session" }));
    expect(onSessionEvent).toHaveBeenCalledWith("sessionStart");
    await user.click(within(dialog).getByRole("button", { name: "End scene" }));
    expect(onSessionEvent).toHaveBeenLastCalledWith("sceneEnd");
  });

  it("keeps the module open when Escape closes the card arrangement on top", async () => {
    const user = userEvent.setup();
    const cards = [domainCard("domain.valor.armorer", "loadout", "armorer")];
    render(
      <Harness
        cards={cards}
        arrangeCards={
          <ManageDomainLoadoutButton
            homebrewInstanceIds={new Set()}
            language="en"
            cards={cards}
            recall="free"
            perfectRecallAvailable={false}
            onMove={vi.fn()}
          />
        }
      />,
    );
    const dialog = await open(user);
    await user.click(within(dialog).getAllByRole("button", { expanded: undefined }).find(
      (button) => button.getAttribute("aria-haspopup") === "dialog",
    )!);
    expect(screen.getAllByRole("dialog")).toHaveLength(2);
    await user.keyboard("{Escape}");
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog", { name: "Rest and session" })).not.toBeNull();
  });

  it.each<[Language, string, string, string]>([
    ["es", "Descanso", "Descanso y sesión", "Completar descanso corto"],
    ["pt", "Descanso", "Descanso e sessão", "Concluir descanso curto"],
  ])("is shown in %s", async (language, trigger, title, confirm) => {
    const user = userEvent.setup();
    render(<Harness language={language} />);
    await user.click(screen.getByRole("button", { name: trigger }));
    const dialog = screen.getByRole("dialog", { name: title });
    expect(within(dialog).getByRole("button", { name: confirm })).not.toBeNull();
    expect(dialog.textContent).not.toMatch(/Short Rest|Downtime moves|No move/);
  });
});
