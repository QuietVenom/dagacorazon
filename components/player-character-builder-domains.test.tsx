// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlayerCharacterBuilderContainer } from "@/components/player-character-builder/container";
import {
  readCharacterRecords,
  writeCharacterRecords,
} from "@/lib/character-storage";
import {
  selectInitialDomainCard,
  confirmPrimaryClassChange,
  selectPrimaryClass,
} from "@/lib/player-character-builder/commands";
import {
  createEmptyPlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";

const navigationState = vi.hoisted(() => ({ query: "section=domains" }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(navigationState.query),
}));

function rangerRecord(name = "Domain Tester") {
  return selectPrimaryClass(
    createEmptyPlayerCharacterRecord({ name }),
    "class.ranger",
  );
}

function renderBuilder(record: PlayerCharacterRecord, language: "en" | "es" = "en") {
  writeCharacterRecords(localStorage, [record]);
  return render(
    <PlayerCharacterBuilderContainer language={language} characterId={record.id} />,
  );
}

function storedRecord(id: string) {
  const record = readCharacterRecords(localStorage).find(
    (entry) => entry.id === id,
  );
  if (!record) throw new Error("missing stored record");
  return record;
}

describe("Builder navigation order", () => {
  beforeEach(() => {
    localStorage.clear();
    navigationState.query = "section=start";
  });
  afterEach(() => cleanup());

  it("places Class, Traits, Equipment, and Domain Cards consecutively after Getting Started", async () => {
    renderBuilder(createEmptyPlayerCharacterRecord({ name: "Nav" }));
    const nav = await screen.findByRole("navigation", {
      name: "Character Builder",
    });
    const labels = Array.from(nav.querySelectorAll("a")).map(
      (link) => link.textContent ?? "",
    );
    const indexOf = (label: string) =>
      labels.findIndex((text) => text.startsWith(label));
    const order = [
      "Getting Started",
      "Class",
      "Traits",
      "Equipment",
      "Domain Cards",
      "Heritage",
      "Background",
      "Experiences",
      "Connections",
      "Level Up",
    ].map(indexOf);
    expect(Math.min(...order)).toBe(0);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(indexOf("Domain Cards")).toBe(indexOf("Equipment") + 1);
    expect(indexOf("Equipment")).toBe(indexOf("Traits") + 1);
  });
});

describe("initial Domain Card selection", () => {
  beforeEach(() => {
    localStorage.clear();
    navigationState.query = "section=domains";
  });
  afterEach(() => cleanup());

  it("presents Ranger's six Level 1 cards with Domain filtering and complete inspectable rules", async () => {
    const record = rangerRecord();
    renderBuilder(record);

    const list = await screen.findByRole("region", {
      name: "Eligible Level 1 cards",
    });
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);
    for (const name of [
      "Deft Maneuvers",
      "I See It Coming",
      "Untouchable",
      "Gifted Tracker",
      "Nature’s Tongue",
      "Vicious Entangle",
    ]) {
      expect(within(list).getByText(name)).not.toBeNull();
    }

    fireEvent.click(within(list).getByRole("button", { name: "Bone" }));
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    fireEvent.click(within(list).getByRole("button", { name: "Both Domains" }));
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);

    fireEvent.click(within(list).getByRole("button", { name: /Untouchable/ }));
    expect(screen.getByText("Preview · not saved")).not.toBeNull();
    expect(
      screen.getByText("Gain a bonus to your Evasion equal to half your Agility."),
    ).not.toBeNull();
    expect(screen.getAllByText(/Recall Cost: 1/).length).toBeGreaterThan(0);

    const stored = storedRecord(record.id);
    expect(stored.creation.domainCardInstanceIds).toEqual([null, null]);
    expect(stored.cards).toHaveLength(record.cards.length);
  });

  it("saves and replaces only through explicit slot actions and persists across reload", async () => {
    const record = rangerRecord();
    const view = renderBuilder(record);

    const list = await screen.findByRole("region", {
      name: "Eligible Level 1 cards",
    });
    fireEvent.click(within(list).getByRole("button", { name: /Deft Maneuvers/ }));
    fireEvent.click(
      screen.getByRole("button", { name: "First card: Save Deft Maneuvers" }),
    );

    let stored = storedRecord(record.id);
    const firstInstanceId = stored.creation.domainCardInstanceIds[0];
    expect(firstInstanceId).not.toBeNull();
    expect(
      stored.cards.find((card) => card.id === firstInstanceId),
    ).toMatchObject({
      definitionId: "domain.bone.deft-maneuvers",
      location: { kind: "domain", zone: "loadout" },
    });

    const saved = screen.getByRole("region", { name: "Your two initial cards" });
    expect(within(saved).getAllByText("Saved choice").length).toBe(1);
    expect(within(saved).getByText("Deft Maneuvers")).not.toBeNull();

    fireEvent.click(within(list).getByRole("button", { name: /Untouchable/ }));
    fireEvent.click(
      screen.getByRole("button", {
        name: "First card: Replace Deft Maneuvers with Untouchable",
      }),
    );
    stored = storedRecord(record.id);
    expect(
      stored.cards.find(
        (card) => card.id === stored.creation.domainCardInstanceIds[0],
      )?.definitionId,
    ).toBe("domain.bone.untouchable");

    view.unmount();
    renderBuilder(storedRecord(record.id));
    const reloaded = await screen.findByRole("region", {
      name: "Your two initial cards",
    });
    expect(within(reloaded).getByText("Untouchable")).not.toBeNull();
    expect(within(reloaded).getByText("Saved choice")).not.toBeNull();
  });

  it("prevents a duplicate definition while allowing two cards from one Domain", async () => {
    let record = rangerRecord();
    record = selectInitialDomainCard(record, 0, "domain.bone.deft-maneuvers");
    renderBuilder(record);

    const list = await screen.findByRole("region", {
      name: "Eligible Level 1 cards",
    });
    fireEvent.click(within(list).getByRole("button", { name: /Deft Maneuvers/ }));
    const duplicate = screen.getByRole("button", {
      name: "Second card: Save Deft Maneuvers",
    });
    expect((duplicate as HTMLButtonElement).disabled).toBe(true);
    expect(
      screen.getByText("Already saved in the other slot. Choose a different card."),
    ).not.toBeNull();

    fireEvent.click(within(list).getByRole("button", { name: /I See It Coming/ }));
    fireEvent.click(
      screen.getByRole("button", { name: "Second card: Save I See It Coming" }),
    );
    const stored = storedRecord(record.id);
    const definitions = stored.creation.domainCardInstanceIds.map(
      (instanceId) =>
        stored.cards.find((card) => card.id === instanceId)?.definitionId,
    );
    expect(definitions).toEqual([
      "domain.bone.deft-maneuvers",
      "domain.bone.i-see-it-coming",
    ]);
    expect(
      stored.cards
        .filter((card) => stored.creation.domainCardInstanceIds.includes(card.id))
        .every((card) => card.location.kind === "domain" && card.location.zone === "loadout"),
    ).toBe(true);
  });

  it("offers only the new Class's cards after a confirmed Class change", async () => {
    let record = rangerRecord();
    record = selectInitialDomainCard(record, 0, "domain.bone.deft-maneuvers");
    expect(() => selectPrimaryClass(record, "class.wizard")).toThrow(
      "class-change-requires-confirmation",
    );
    record = confirmPrimaryClassChange(record, "class.wizard");
    renderBuilder(record);

    expect(record.creation.domainCardInstanceIds).toEqual([null, null]);
    const list = await screen.findByRole("region", {
      name: "Eligible Level 1 cards",
    });
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);
    expect(screen.queryByText("Deft Maneuvers")).toBeNull();
    expect(within(list).getByText("Book of Ava")).not.toBeNull();
    expect(within(list).getByText("Bolt Beacon")).not.toBeNull();
  });

  it("keeps the Domain section accessible without a Class and fabricates no access", async () => {
    renderBuilder(createEmptyPlayerCharacterRecord({ name: "No Class" }));
    expect(
      await screen.findByText("Choose a Class to reveal its Domains."),
    ).not.toBeNull();
    expect(
      screen.queryByRole("region", { name: "Eligible Level 1 cards" }),
    ).toBeNull();
  });
});

describe("Rules & guidance dialogs", () => {
  beforeEach(() => {
    localStorage.clear();
    navigationState.query = "section=domains";
  });
  afterEach(() => cleanup());

  it("opens a localized Domain guide with focus management and keeps the inspected card", async () => {
    const record = rangerRecord();
    renderBuilder(record, "es");

    const list = await screen.findByRole("region", {
      name: "Cartas de nivel 1 elegibles",
    });
    // Every Domain is translated: the card reads in Spanish, with no English notice.
    fireEvent.click(within(list).getByRole("button", { name: /Rastreador dotado/ }));
    expect(screen.getByText("Vista previa · sin guardar")).not.toBeNull();
    expect(
      screen.queryByText("El texto oficial de la carta se muestra en inglés."),
    ).toBeNull();

    const trigger = screen.getByRole("button", { name: "Reglas y guía" });
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByText("Elegir tus primeras cartas"),
    ).not.toBeNull();
    expect(
      within(dialog).getByText(/consejo amistoso de mesa, no una regla/),
    ).not.toBeNull();

    const closeButtons = within(dialog).getAllByRole("button");
    const last = closeButtons[closeButtons.length - 1];
    last.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(document.activeElement).toBe(closeButtons[0]);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);

    expect(screen.getByText("Vista previa · sin guardar")).not.toBeNull();
    const stored = storedRecord(record.id);
    expect(stored.creation.domainCardInstanceIds).toEqual([null, null]);
  });

  it("keeps the Equipment preview and selections while its guide opens and closes", async () => {
    navigationState.query = "section=equipment";
    const record = rangerRecord();
    renderBuilder(record, "es");

    const previews = await screen.findAllByText("Vista previa · sin guardar");
    expect(previews.length).toBeGreaterThan(0);
    const primarySelect = screen.getByLabelText(
      "Arma principal — Vista previa",
    ) as HTMLSelectElement;
    const previewValue = primarySelect.value;
    expect(previewValue).not.toBe("");

    const trigger = screen.getByRole("button", { name: "Reglas y guía" });
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Competencia y daño")).not.toBeNull();
    expect(within(dialog).getByText("Inventario inicial")).not.toBeNull();

    const closeButtons = within(dialog).getAllByRole("button", {
      name: "Cerrar guía",
    });
    fireEvent.click(closeButtons[closeButtons.length - 1]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);

    expect(
      (screen.getByLabelText("Arma principal — Vista previa") as HTMLSelectElement)
        .value,
    ).toBe(previewValue);
    expect(screen.getAllByText("Vista previa · sin guardar").length).toBe(
      previews.length,
    );
    expect(storedRecord(record.id).creation.equipment).toEqual(
      record.creation.equipment,
    );
  });
});
