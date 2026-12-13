// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DomainLoadoutManager } from "@/components/domain-loadout/manager";
import { createCharacterCardInstance } from "@/lib/card-runtime";

afterEach(cleanup);

const card = (name: string, zone: "loadout" | "vault", domain = "bone") =>
  createCharacterCardInstance({
    id: `instance-${name}`,
    definitionId: `domain.${domain}.${name}`,
    location: { kind: "domain", zone },
  });

const BONE = ["deft-maneuvers", "i-see-it-coming", "untouchable", "ferocity", "strategic-approach"];
// Conjure Swarm has Recall Cost 1.
const swarm = (zone: "loadout" | "vault") => card("conjure-swarm", zone, "sage");

function open(
  cards: ReturnType<typeof card>[],
  recall: "free" | "stress",
  onMove: (id: string, zone: "loadout" | "vault") => string | void = vi.fn(),
  perfectRecallAvailable = false,
) {
  render(
    <DomainLoadoutManager
      extraInstanceIds={new Set()}
      language="en"
      cards={cards}
      recall={recall}
      recallReduction={
        perfectRecallAvailable ? { name: "Perfect Recall", amount: 1 } : undefined
      }
      onMove={onMove}
      onClose={vi.fn()}
    />,
  );
  const dialog = within(screen.getByRole("dialog", { name: "Loadout & Vault" }));
  // A mouse drag drawn by the app: press the card's row, move past the start
  // distance, and release over the column. jsdom lays nothing out, so the
  // element under the pointer is answered here.
  const drop = (zone: "Loadout" | "Vault", instanceId: string) => {
    const row = dialog.getAllByRole("button", {
      name: new RegExp(instanceId.replace("instance-", "").replace(/-/g, " "), "i"),
    })[0];
    const region = dialog.getByRole("region", { name: zone });
    document.elementFromPoint = () => region;
    const pointer = { pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0 };
    fireEvent.pointerDown(row, { ...pointer, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { ...pointer, clientX: 40, clientY: 60 });
    fireEvent.pointerUp(window, { ...pointer, clientX: 40, clientY: 60 });
    // The browser follows a mouse release with a click; the drag swallows it.
    fireEvent.click(region);
  };
  return { dialog, drop, onMove };
}

describe("Loadout and Vault manager", () => {
  it("moves a dropped card for free in the Builder", () => {
    const { dialog, drop, onMove } = open([card("ferocity", "loadout"), swarm("vault")], "free");
    drop("Loadout", "instance-conjure-swarm");
    expect(onMove).toHaveBeenCalledWith("instance-conjure-swarm", "loadout", undefined);
    expect(dialog.getByRole("status").textContent).toBe("Conjure Swarm moved to Loadout.");
  });

  it("asks for confirmation before a recall that marks Stress", () => {
    const { dialog, drop, onMove } = open([card("ferocity", "loadout"), swarm("vault")], "stress");

    drop("Loadout", "instance-conjure-swarm");
    expect(onMove).not.toHaveBeenCalled();
    expect(dialog.getByRole("status").textContent).toMatch(/marks 1 Stress/);

    fireEvent.click(dialog.getByRole("button", { name: "Recall to Loadout · mark 1 Stress" }));
    expect(onMove).toHaveBeenCalledWith("instance-conjure-swarm", "loadout", undefined);

    // Sending a card to the Vault never costs anything.
    drop("Vault", "instance-ferocity");
    expect(onMove).toHaveBeenLastCalledWith("instance-ferocity", "vault", undefined);
  });

  it("offers Perfect Recall only when available and lowers the cost by 1", () => {
    const first = open([swarm("vault")], "stress");
    fireEvent.click(first.dialog.getByRole("button", { name: /Conjure Swarm/ }));
    expect(first.dialog.queryByRole("checkbox")).toBeNull();
    cleanup();

    const { dialog, onMove } = open([swarm("vault")], "stress", vi.fn(), true);
    fireEvent.click(dialog.getByRole("button", { name: /Conjure Swarm/ }));
    fireEvent.click(
      dialog.getByRole("checkbox", { name: /Perfect Recall: reduce Recall Cost by 1/ }),
    );
    fireEvent.click(dialog.getByRole("button", { name: "Recall to Loadout · mark 0 Stress" }));
    expect(onMove).toHaveBeenCalledWith("instance-conjure-swarm", "loadout", {
      perfectRecall: true,
    });
  });

  it("refuses a sixth Loadout card and says why", () => {
    const { dialog, drop, onMove } = open(
      [...BONE.map((name) => card(name, "loadout")), swarm("vault")],
      "free",
    );
    expect(within(dialog.getByRole("region", { name: "Loadout" })).getByText("5/5")).not.toBeNull();

    drop("Loadout", "instance-conjure-swarm");
    expect(onMove).not.toHaveBeenCalled();
    expect(dialog.getByRole("status").textContent).toMatch(/Loadout is full/);
    expect(
      (dialog.getByRole("button", { name: "Move to Loadout" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("shows the host's rejection instead of a success message", () => {
    const { dialog } = open([card("ferocity", "loadout")], "free", () => "Not allowed.");
    fireEvent.click(dialog.getByRole("button", { name: /Ferocity/ }));
    fireEvent.click(dialog.getByRole("button", { name: "Move to Vault" }));
    expect(dialog.getByRole("status").textContent).toBe("Not allowed.");
  });

  it("shows the Vault one page at a time and restarts at page one on a filter", () => {
    const vault = [
      ...BONE.map((name) => card(name, "vault")),
      ...["natures-tongue", "gifted-tracker", "vicious-entangle", "conjure-swarm", "natural-familiar"].map(
        (name) => card(name, "vault", "sage"),
      ),
    ];
    const { dialog } = open(vault, "free");
    const region = within(dialog.getByRole("region", { name: "Vault" }));
    const rows = () => region.getAllByRole("button", { pressed: false }).length;
    expect(region.getByText("Page 1 of 2")).toBeTruthy();
    expect(rows()).toBe(8);
    fireEvent.click(region.getByRole("button", { name: "Next page" }));
    expect(region.getByText("Page 2 of 2")).toBeTruthy();
    expect(rows()).toBe(2);
    const domain = region.getByRole("combobox", { name: "Domain" }) as HTMLSelectElement;
    const bone = [...domain.options].find((option) => /bone/i.test(option.text))!;
    fireEvent.change(domain, { target: { value: bone.value } });
    expect(region.queryByText(/Page \d of/)).toBeNull();
    expect(rows()).toBe(5);
  });
});
