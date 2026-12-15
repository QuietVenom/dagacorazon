// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { PlayerCharacterBuilderContainer } from "@/components/player-character-builder/container";
import { PlayerCharacterContainer } from "@/components/player-character-container";
import {
  CHARACTER_STORAGE_KEY,
  readCharacterRecords,
  writeCharacterRecords,
} from "@/lib/character-storage";
import {
  applyClassEquipmentPreset,
  selectFoundation,
  selectMixedAncestry,
  selectPrimaryClass,
  selectShapeshifterFeature,
  selectSingleAncestry,
  selectTransformation,
} from "@/lib/player-character-builder/commands";
import { setCharacterLevel } from "@/lib/player-character-builder/progression-commands";
import { assessPlayerCharacter, createEmptyPlayerCharacterRecord } from "@/lib/player-character-record";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { createRangerCompanion } from "@/lib/ranger-companion";

const navigationState = vi.hoisted(() => ({ query: "section=start" }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(navigationState.query),
}));

/** Shows the Features carousel of the Sheet and returns the named card. */
async function openSheetCard(name: string) {
  await screen.findByRole("tablist");
  const features = await waitFor(() => {
    const found = screen
      .getAllByRole("button")
      .find(
        (button) =>
          button.hasAttribute("aria-pressed") &&
          /^(Features|Rasgos)/.test(button.textContent ?? ""),
      );
    if (!found) throw new Error("No Features selector on the Sheet");
    return found;
  });
  if (features.getAttribute("aria-pressed") !== "true") fireEvent.click(features);
  return screen.findByRole("article", { name });
}

describe("character-specific initial Builder", () => {
  beforeEach(() => {
    localStorage.clear();
    navigationState.query = "section=start";
  });
  afterEach(() => cleanup());

  it("loads and saves only the exact routed character while keeping Sheet navigation available", async () => {
    const first = createEmptyPlayerCharacterRecord({ name: "First" });
    const second = createEmptyPlayerCharacterRecord({ name: "Second" });
    writeCharacterRecords(localStorage, [first, second]);

    render(
      <PlayerCharacterBuilderContainer
        language="en"
        characterId={second.id}
      />,
    );

    const name = await screen.findByLabelText("Character name");
    expect((name as HTMLInputElement).value).toBe("Second");
    expect(screen.queryByDisplayValue("First")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Character Sheet" }).getAttribute("href"),
    ).toBe(`/personaje/${second.id}`);

    fireEvent.change(name, { target: { value: "Second Revised" } });
    fireEvent.blur(name);

    await waitFor(() => {
      const records = readCharacterRecords(localStorage);
      expect(records.find((record) => record.id === first.id)?.identity.name).toBe(
        "First",
      );
      expect(
        records.find((record) => record.id === second.id)?.identity.name,
      ).toBe("Second Revised");
    });
  });

  it("supports free URL-addressable navigation and non-blocking incomplete records", async () => {
    const record = createEmptyPlayerCharacterRecord({ name: "Incomplete" });
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterBuilderContainer
        language="es"
        characterId={record.id}
      />,
    );

    await screen.findByDisplayValue("Incomplete");
    expect(
      screen.getAllByText(/pendientes/).some((entry) =>
        entry.textContent?.includes("14 pendientes"),
      ),
    ).toBe(true);
    expect(
      screen.getByRole("link", { name: /^Clase/ }).getAttribute("href"),
    ).toBe(`/personaje/${record.id}/crear?section=class`);
    expect(
      screen.getByRole("link", { name: /^Herencia/ }).getAttribute("href"),
    ).toBe(`/personaje/${record.id}/crear?section=heritage`);
    const builderLinks = Array.from(
      screen
        .getByRole("navigation", { name: "Creador de personaje" })
        .querySelectorAll("a"),
    );
    expect(builderLinks.findIndex((link) => link.textContent?.includes("Atributos"))).toBe(
      builderLinks.findIndex((link) => link.textContent?.includes("Clase")) + 1,
    );
    expect(builderLinks.findIndex((link) => link.textContent?.includes("Atributos"))).toBeLessThan(
      builderLinks.findIndex((link) => link.textContent?.includes("Herencia")),
    );
    expect(
      screen
        .getByRole("link", { name: "Hoja de personaje" })
        .getAttribute("href"),
    ).toBe(`/personaje/${record.id}`);
    expect(screen.queryByLabelText("Tu trasfondo (opcional)")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Trasfondo" }).getAttribute("href"),
    ).toBe(`/personaje/${record.id}/crear?section=background`);
    expect(
      screen.getByRole("link", { name: "Conexiones" }).getAttribute("href"),
    ).toBe(`/personaje/${record.id}/crear?section=connections`);
  });

  it("saves Beastbound Companion details and marks completion only after all required text", async () => {
    navigationState.query = "section=companion";
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({ name: "Ranger" }), "class.ranger");
    record = selectFoundation(record, "subclass.ranger.beastbound.foundation");
    writeCharacterRecords(localStorage, [record]);

    const view = render(<PlayerCharacterBuilderContainer language="en" characterId={record.id} />);
    expect(await screen.findByLabelText("Companion name")).not.toBeNull();
    expect(readCharacterRecords(localStorage)[0].companion).toBeNull();

    fireEvent.change(screen.getByLabelText("Companion name"), { target: { value: "Niffler" } });
    await waitFor(() => expect(readCharacterRecords(localStorage)[0].companion?.name).toBe("Niffler"));
    expect(assessPlayerCharacter(readCharacterRecords(localStorage)[0], { equipment: equipmentDefinitions }).nodes.find((node) => node.id === "creation.companion")?.status).toBe("pending");
    fireEvent.change(screen.getByLabelText("Animal kind"), { target: { value: "Fox" } });
    fireEvent.change(screen.getByLabelText("First Companion Experience"), { target: { value: "Scout" } });
    fireEvent.change(screen.getByLabelText("Second Companion Experience"), { target: { value: "Guardian" } });
    fireEvent.change(screen.getByLabelText("Attack name or method"), { target: { value: "Bite" } });
    fireEvent.change(screen.getByLabelText("Damage type"), { target: { value: "magic" } });

    await waitFor(() => {
      const saved = readCharacterRecords(localStorage)[0];
      expect(saved.companion?.attackDescription).toBe("Bite");
      expect(saved.companion?.attackType).toBe("magic");
      expect(assessPlayerCharacter(saved, { equipment: equipmentDefinitions }).nodes.find((node) => node.id === "creation.companion")?.status).toBe("complete");
    });
    expect(screen.getByText("5 of 5 details ready")).not.toBeNull();

    view.unmount();
    render(<PlayerCharacterContainer language="en" characterId={record.id} definitions={{ equipment: equipmentDefinitions }} />);
    expect((await screen.findAllByText("Niffler")).length).toBeGreaterThan(0);
    // The Sheet shows the authored profile as text, never as fields.
    const companion = document.getElementById("ranger-companion")!;
    expect(
      within(companion).getByRole("region", { name: "Companion profile" })
        .textContent,
    ).toContain("Fox");
    const attack = within(companion).getByRole("region", {
      name: "Attack and damage",
    });
    expect(within(attack).getByText("Bite")).not.toBeNull();
    expect(attack.textContent).toContain("Magic");
    expect(
      within(companion).getByRole("region", { name: "Companion Experiences" })
        .textContent,
    ).toContain("Scout +2");
    expect(within(companion).queryAllByRole("textbox")).toHaveLength(0);
    expect(screen.getByRole("link", { name: "Edit companion details" }).getAttribute("href")).toBe(`/personaje/${record.id}/crear?section=companion`);
  });

  it("keeps a Companion draft dormant across a subclass change and guards stale links", async () => {
    navigationState.query = "section=companion";
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.ranger");
    record = selectFoundation(record, "subclass.ranger.beastbound.foundation");
    record.companion = { ...createRangerCompanion(), name: "Morrow" };
    record = selectFoundation(record, "subclass.ranger.wayfinder.foundation");
    writeCharacterRecords(localStorage, [record]);

    const view = render(<PlayerCharacterBuilderContainer language="es" characterId={record.id} />);
    expect((await screen.findByRole("status")).textContent).toContain("solo está disponible");
    expect(screen.queryByLabelText("Nombre del compañero")).toBeNull();
    expect(screen.queryByRole("link", { name: /^Compañero/ })).toBeNull();
    expect(readCharacterRecords(localStorage)[0].companion?.name).toBe("Morrow");

    record = selectFoundation(record, "subclass.ranger.beastbound.foundation");
    writeCharacterRecords(localStorage, [record]);
    view.rerender(<PlayerCharacterBuilderContainer language="es" characterId={record.id} />);
    expect(await screen.findByDisplayValue("Morrow")).not.toBeNull();
  });

  it("edits an existing Sheet companion without resetting Training or Stress", async () => {
    navigationState.query = "section=companion";
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.ranger");
    record = selectFoundation(record, "subclass.ranger.beastbound.foundation");
    record = setCharacterLevel(record, 2);
    record = {
      ...record,
      companion: {
        ...createRangerCompanion(),
        name: "Old name",
        training: [{ optionId: "aware" }],
        markedStress: 1,
      },
    };
    writeCharacterRecords(localStorage, [record]);

    render(<PlayerCharacterBuilderContainer language="en" characterId={record.id} />);
    const name = await screen.findByLabelText("Companion name");
    expect((name as HTMLInputElement).value).toBe("Old name");
    fireEvent.change(name, { target: { value: "New name" } });
    await waitFor(() => {
      const companion = readCharacterRecords(localStorage)[0].companion;
      expect(companion?.name).toBe("New name");
      expect(companion?.markedStress).toBe(1);
      expect(companion?.training).toEqual([{ optionId: "aware" }]);
    });
  });

  it("points Druids to the Sheet Beastform control without adding a creation step", async () => {
    navigationState.query = "section=class";
    const record = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.druid");
    writeCharacterRecords(localStorage, [record]);
    render(<PlayerCharacterBuilderContainer language="en" characterId={record.id} />);
    expect((await screen.findByRole("link", { name: "Open Beastform on the Sheet" })).getAttribute("href")).toBe(`/personaje/${record.id}#beastform-title`);
    expect(screen.queryByRole("link", { name: /^Companion/ })).toBeNull();
  });

  it("summarizes the build in the header and shows a dash for what is not chosen yet", async () => {
    const fact = (group: HTMLElement, label: string) =>
      within(group).getByText(label, { selector: "dt" }).nextElementSibling?.textContent;
    const empty = createEmptyPlayerCharacterRecord({ name: "Blank" });
    writeCharacterRecords(localStorage, [empty]);
    const first = render(<PlayerCharacterBuilderContainer language="en" characterId={empty.id} />);
    const blank = await screen.findByRole("group", { name: "Character summary" });
    expect(fact(blank, "Level")).toBe("1");
    expect(fact(blank, "Class")).toBe("—");
    expect(fact(blank, "Domains")).toBe("—");
    expect(fact(screen.getByRole("group", { name: "Defenses and Traits" }), "Evasion")).toBe("—");
    first.unmount();

    const ranger = selectPrimaryClass(createEmptyPlayerCharacterRecord({ name: "Dakute" }), "class.ranger");
    writeCharacterRecords(localStorage, [ranger]);
    render(<PlayerCharacterBuilderContainer language="es" characterId={ranger.id} />);
    const summary = await screen.findByRole("group", { name: "Resumen del personaje" });
    expect(fact(summary, "Clase")).toBe("Explorador");
    expect(fact(summary, "Dominios")).toBe("Hueso · Sabio");
    const numbers = screen.getByRole("group", { name: "Defensas y Atributos" });
    expect(fact(numbers, "Evasión")).toBe("12");
    expect(fact(numbers, "PV")).toBe("6");
    expect(fact(numbers, "Estrés")).toBe("6");
    // Defenses come first, Traits below them.
    expect([...numbers.querySelectorAll("dt")].map((term) => term.textContent)).toEqual([
      "Armadura", "Evasión", "PV", "Estrés",
      "Agilidad", "Fuerza", "Fineza", "Instinto", "Presencia", "Conocimiento",
    ]);
  });

  it("compares, selects, replaces, and clears the two Ranger Foundations", async () => {
    navigationState.query = "section=class";
    const record = createEmptyPlayerCharacterRecord({ name: "Class Layout" });
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterBuilderContainer language="en" characterId={record.id} />,
    );

    expect(screen.queryByLabelText("Search Classes")).toBeNull();
    expect(screen.queryByLabelText("Search Foundations")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Ranger" })).toBeNull();
    expect(screen.queryByText("Choose a Subclass")).toBeNull();

    fireEvent.change(screen.getByLabelText("Choose a Class"), {
      target: { value: "class.ranger" },
    });

    expect(await screen.findByRole("heading", { name: "Ranger" })).not.toBeNull();
    expect(
      screen.getByText("Bone · Sage — Evasion 12, Hit Points 6"),
    ).not.toBeNull();
    expect(
      screen.getByRole("heading", { name: "Ranger's Hope Feature" }),
    ).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Subclasses" })).not.toBeNull();
    expect(
      screen.getByRole("heading", { name: "Background Questions" }),
    ).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Connections" })).not.toBeNull();

    expect(screen.getAllByRole("heading", { name: "Beastbound" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("heading", { name: "Wayfinder" }).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Play the Beastbound if you want to form a deep bond with an animal ally.").length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("Companion").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Ruthless Predator").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Spellcast Trait: Agility")).toHaveLength(2);

    const chooseButtons = screen.getAllByRole("button", {
      name: "Choose this Subclass",
    });
    fireEvent.click(chooseButtons[0]);
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Selected Subclass" }).getAttribute(
          "aria-pressed",
        ),
      ).toBe("true");
      const stored = readCharacterRecords(localStorage)[0];
      expect(
        stored.cards.find(
          (card) => card.id === stored.creation.foundationCardInstanceId,
        )?.definitionId,
      ).toBe("subclass.ranger.beastbound.foundation");
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Choose this Subclass" }),
    );
    await waitFor(() => {
      const stored = readCharacterRecords(localStorage)[0];
      expect(
        stored.cards.find(
          (card) => card.id === stored.creation.foundationCardInstanceId,
        )?.definitionId,
      ).toBe("subclass.ranger.wayfinder.foundation");
      expect(
        stored.cards.some(
          (card) =>
            card.definitionId === "subclass.ranger.beastbound.foundation",
        ),
      ).toBe(false);
    });

    const classSelect = screen.getByLabelText("Choose a Class") as HTMLSelectElement;
    fireEvent.change(classSelect, { target: { value: "class.druid" } });

    const dialog = screen.getByRole("alertdialog", {
      name: "Change Class to Druid?",
    });
    expect(document.activeElement).toBe(
      within(dialog).getByRole("button", { name: "Cancel" }),
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(document.activeElement).toBe(classSelect);
    expect(classSelect.value).toBe("class.ranger");
    expect(
      readCharacterRecords(localStorage)[0].creation.foundationCardInstanceId,
    ).not.toBeNull();

    fireEvent.change(classSelect, { target: { value: "class.druid" } });
    fireEvent.click(
      screen.getByRole("button", { name: "Change Class and reset" }),
    );

    await waitFor(() => {
      const stored = readCharacterRecords(localStorage)[0];
      expect(
        stored.cards.find(
          (card) => card.id === stored.creation.classCardInstanceId,
        )?.definitionId,
      ).toBe("class.druid");
      expect(stored.creation.foundationCardInstanceId).toBeNull();
      expect(screen.queryByRole("button", { name: "Selected Subclass" })).toBeNull();
    });
  });

  it("applies, unlocks, customizes, and reloads the guided Ranger Traits", async () => {
    navigationState.query = "section=traits";
    let record = createEmptyPlayerCharacterRecord({ name: "Trait Guide" });
    record = selectPrimaryClass(record, "class.ranger");
    writeCharacterRecords(localStorage, [record]);

    const view = render(
      <PlayerCharacterBuilderContainer language="en" characterId={record.id} />,
    );

    expect(await screen.findByRole("heading", { name: "Agility" })).not.toBeNull();
    expect(screen.getByText("Sprint · Leap · Maneuver")).not.toBeNull();
    const currentTraits = screen.getByRole("region", { name: "Current Traits" });
    expect(currentTraits.querySelectorAll('[aria-label$=": Pending"]')).toHaveLength(6);
    const suggestion = screen.getByRole("switch", {
      name: /Use suggested Traits/,
    });
    fireEvent.click(suggestion);

    await waitFor(() => {
      expect(readCharacterRecords(localStorage)[0].creation.traits).toEqual({
        agility: 2,
        strength: 0,
        finesse: 1,
        instinct: 1,
        presence: -1,
        knowledge: 0,
      });
      expect(
        (screen.getByLabelText("Trait for +2") as HTMLSelectElement).disabled,
      ).toBe(true);
      expect(currentTraits.querySelector('[aria-label="Agility: +2"]')).not.toBeNull();
      expect(currentTraits.querySelector('[aria-label="Strength: +0"]')).not.toBeNull();
      expect(currentTraits.querySelector('[aria-label="Presence: -1"]')).not.toBeNull();
    });

    fireEvent.click(suggestion);
    expect(
      (screen.getByLabelText("Trait for +2") as HTMLSelectElement).disabled,
    ).toBe(false);
    fireEvent.change(screen.getByLabelText("Trait for +2"), {
      target: { value: "strength" },
    });
    await waitFor(() => {
      expect(readCharacterRecords(localStorage)[0].creation.traits).toEqual({
        agility: 0,
        strength: 2,
        finesse: 1,
        instinct: 1,
        presence: -1,
        knowledge: 0,
      });
      expect(currentTraits.querySelector('[aria-label="Agility: +0"]')).not.toBeNull();
      expect(currentTraits.querySelector('[aria-label="Strength: +2"]')).not.toBeNull();
    });
    expect(
      Array.from(
        (screen.getByLabelText("First Trait for +1") as HTMLSelectElement)
          .options,
      ).find((option) => option.value === "strength")?.disabled,
    ).toBe(true);

    view.unmount();
    render(
      <PlayerCharacterBuilderContainer language="en" characterId={record.id} />,
    );
    expect(
      (await screen.findByLabelText("Trait for +2") as HTMLSelectElement).value,
    ).toBe("strength");
    expect(
      (screen.getByRole("switch", {
        name: /Use suggested Traits/,
      }) as HTMLInputElement).checked,
    ).toBe(false);
  });

  it("preserves a legacy-invalid Trait record until the player explicitly resets it", async () => {
    navigationState.query = "section=traits";
    const record = createEmptyPlayerCharacterRecord({ name: "Invalid Traits" });
    record.creation.traits = {
      agility: 2,
      strength: 2,
      finesse: 1,
      instinct: 0,
      presence: -1,
      knowledge: 0,
    };
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterBuilderContainer language="en" characterId={record.id} />,
    );

    expect(
      await screen.findByText("This saved Trait distribution needs correction"),
    ).not.toBeNull();
    expect(readCharacterRecords(localStorage)[0].creation.traits.strength).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: "Reset initial Traits" }));
    await waitFor(() => {
      expect(Object.values(readCharacterRecords(localStorage)[0].creation.traits)).toEqual([
        null,
        null,
        null,
        null,
        null,
        null,
      ]);
    });
  });

  it("reveals localized Background prompts only after a Class is selected", async () => {
    navigationState.query = "section=background";
    const classless = createEmptyPlayerCharacterRecord({ name: "Classless" });
    writeCharacterRecords(localStorage, [classless]);

    const view = render(
      <PlayerCharacterBuilderContainer
        language="es"
        characterId={classless.id}
      />,
    );

    expect(
      await screen.findByText(/Elige una Clase para mostrar sus preguntas/),
    ).not.toBeNull();
    expect(screen.queryByLabelText("Respuesta a la pregunta 1")).toBeNull();
    const classlessWriting = screen.getByLabelText("Tu trasfondo (opcional)");
    fireEvent.change(classlessWriting, { target: { value: "Sin Clase aún." } });
    fireEvent.blur(classlessWriting);
    await waitFor(() => {
      expect(readCharacterRecords(localStorage)[0].creation.background).toBe(
        "Sin Clase aún.",
      );
    });

    view.unmount();
    const bard = selectPrimaryClass(readCharacterRecords(localStorage)[0], "class.bard");
    writeCharacterRecords(localStorage, [bard]);
    render(
      <PlayerCharacterBuilderContainer language="es" characterId={bard.id} />,
    );

    expect(
      await screen.findByText(
        "¿Quién de tu comunidad te enseñó a tener tanta confianza en ti?",
      ),
    ).not.toBeNull();
    expect(
      screen.getByText(
        "Siempre has admirado a otro bardo. ¿Quién es y por qué lo idolatras?",
      ),
    ).not.toBeNull();

    const background = screen.getByLabelText("Tu trasfondo (opcional)");
    fireEvent.change(background, {
      target: { value: "Aprendí canciones en los caminos." },
    });
    fireEvent.blur(background);

    await waitFor(() => {
      expect(readCharacterRecords(localStorage)[0].creation.background).toBe(
        "Aprendí canciones en los caminos.",
      );
    });
  });

  it("shows the selected Class Connection prompts and persists freeform connections", async () => {
    navigationState.query = "section=connections";
    let record = createEmptyPlayerCharacterRecord({ name: "Connected" });
    record = selectPrimaryClass(record, "class.wizard");
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterBuilderContainer language="en" characterId={record.id} />,
    );

    expect(
      await screen.findByText(
        "What weird hobby or strange fascination do we both share?",
      ),
    ).not.toBeNull();
    const connections = screen.getByLabelText("Your connections (optional)");
    fireEvent.change(connections, {
      target: { value: "I trust Mira with my spellbook.\nTarin knows my rival." },
    });
    fireEvent.blur(connections);

    await waitFor(() => {
      expect(readCharacterRecords(localStorage)[0].creation.connections).toEqual([
        "I trust Mira with my spellbook.",
        "Tarin knows my rival.",
      ]);
    });
  });

  it("persists an Equipment preset and keeps every resulting choice correctable", async () => {
    navigationState.query = "section=equipment";
    let record = createEmptyPlayerCharacterRecord({ name: "Equipment Test" });
    record = selectPrimaryClass(record, "class.bard");
    record = selectFoundation(
      record,
      "subclass.bard.troubadour.foundation",
    );
    writeCharacterRecords(localStorage, [record]);

    const view = render(
      <PlayerCharacterBuilderContainer
        language="en"
        characterId={record.id}
      />,
    );

    fireEvent.click(await screen.findByText("Suggested for this Class"));
    fireEvent.click(screen.getByRole("button", { name: "Apply suggested Equipment" }));
    const primary = screen.getByLabelText("Primary weapon — Preview");
    const primarySection = screen.getByRole("heading", { name: "Primary weapon" }).closest("section")!;
    await waitFor(() => expect(within(primarySection).getByText("Saved choice")).not.toBeNull());

    fireEvent.change(primary, {
      target: { value: "equipment.physical-weapons.dagger" },
    });
    expect(within(primarySection).getByText("Preview · not saved")).not.toBeNull();
    expect(within(primarySection).getAllByText("Saved choice")).toHaveLength(1);
    expect(within(primarySection).getByRole("heading", { name: "Rapier" })).not.toBeNull();
    expect(within(primarySection).getByRole("heading", { name: "Dagger" })).not.toBeNull();
    const beforeReplacement = readCharacterRecords(localStorage)[0];
    expect(beforeReplacement.equipment.find((item) => item.id === beforeReplacement.creation.equipment.primaryWeaponId)?.definitionId).toBe("equipment.physical-weapons.rapier");
    fireEvent.click(within(primarySection).getByRole("button", { name: "Replace Rapier with Dagger" }));
    await waitFor(() => {
      const stored = readCharacterRecords(localStorage)[0];
      const selected = stored.equipment.find(
        (item) => item.id === stored.creation.equipment.primaryWeaponId,
      );
      expect(selected?.definitionId).toBe(
        "equipment.physical-weapons.dagger",
      );
      expect(within(primarySection).queryByText("Preview · not saved")).toBeNull();
      expect(within(primarySection).getAllByText("Saved choice")).toHaveLength(1);
      expect(within(primarySection).queryByRole("heading", { name: "Rapier" })).toBeNull();
      expect(within(primarySection).getByRole("button", { name: "Remove Dagger" })).not.toBeNull();
    });

    view.unmount();
    render(
      <PlayerCharacterBuilderContainer
        language="en"
        characterId={record.id}
      />,
    );
    expect(
      (await screen.findByLabelText("Primary weapon — Preview") as HTMLSelectElement)
        .value,
    ).toBe("equipment.physical-weapons.dagger");
  });

  it("explains Ranger recommendations and universal grants before any equipment choice", async () => {
    navigationState.query = "section=equipment";
    const record = selectPrimaryClass(createEmptyPlayerCharacterRecord({ name: "Ranger Gear" }), "class.ranger");
    writeCharacterRecords(localStorage, [record]);
    render(<PlayerCharacterBuilderContainer language="en" characterId={record.id} />);

    const suggestion = await screen.findByText("Suggested for this Class");
    expect(suggestion.closest("details")?.open).toBe(false);
    fireEvent.click(suggestion);
    expect(suggestion.closest("details")?.open).toBe(true);
    expect(screen.getAllByText("Shortbow").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Leather Armor").length).toBeGreaterThan(0);
    expect(screen.getByText("No secondary weapon: the primary uses two hands.")).not.toBeNull();
    expect(screen.getByText("Torch")).not.toBeNull();
    expect(screen.getByText("50 feet of rope")).not.toBeNull();
    expect(screen.getByText("Basic supplies")).not.toBeNull();
    expect(screen.getByText("Gold: 1 handful")).not.toBeNull();
    expect(screen.getByText(/Clear 1d4 HP/)).not.toBeNull();
    expect(screen.getAllByText("Physical weapon").length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText("Starting potion"), {
      target: { value: "equipment.consumables.minor-stamina-potion" },
    });
    await waitFor(() => {
      const potionCard = screen.getAllByText("Minor Stamina Potion").find((element) => element.tagName === "STRONG")?.closest("p");
      expect(potionCard?.className).toContain("border-emerald");
    });
    expect(screen.queryByText("Current choice: Minor Stamina Potion")).toBeNull();
  });

  it("localizes Equipment guidance and keeps manual choices keyboard-focusable", async () => {
    navigationState.query = "section=equipment";
    const record = selectPrimaryClass(createEmptyPlayerCharacterRecord({}), "class.ranger");
    writeCharacterRecords(localStorage, [record]);
    render(<PlayerCharacterBuilderContainer language="es" characterId={record.id} />);
    expect(await screen.findByText("Antorcha")).not.toBeNull();
    expect(screen.getByText("Suministros básicos")).not.toBeNull();
    expect(screen.getByText("Oro: 1 puñado")).not.toBeNull();
    const preview = screen.getByLabelText("Arma principal — Vista previa");
    preview.focus();
    expect(document.activeElement).toBe(preview);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Guardar Arco corto" }));
  });

  it("saves a secondary as carried gear beside Ranger's two-handed Shortbow", async () => {
    navigationState.query = "section=equipment";
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({ name: "Carried Grappler" }), "class.ranger");
    record = applyClassEquipmentPreset(record, "class.ranger");
    writeCharacterRecords(localStorage, [record]);
    const view = render(<PlayerCharacterBuilderContainer language="en" characterId={record.id} />);
    await screen.findByLabelText("Secondary weapon — Preview");
    expect([...document.querySelectorAll("aside")].every((aside) => Boolean(aside.textContent?.trim()))).toBe(true);
    const shortbowTitle = screen.getAllByRole("heading", { name: "Shortbow" })[0];
    expect(shortbowTitle.parentElement?.className).toContain("flex");

    fireEvent.change(screen.getByLabelText("Secondary weapon — Preview"), {
      target: { value: "equipment.secondary-weapons.grappler" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Grappler" }));
    await waitFor(() => {
      const saved = readCharacterRecords(localStorage)[0];
      expect(saved.equipment.find((item) => item.id === saved.creation.equipment.secondaryWeaponId)?.equippedSlot).toBeNull();
      expect(screen.queryByText(/cannot be paired/)).toBeNull();
    });

    view.unmount();
    render(<PlayerCharacterBuilderContainer language="en" characterId={record.id} />);
    expect((await screen.findByLabelText("Secondary weapon — Preview") as HTMLSelectElement).value).toBe("equipment.secondary-weapons.grappler");
  });

  it("saves Wizard's narrative spell carrier without changing the Equipment preset", async () => {
    navigationState.query = "section=equipment";
    let record = selectPrimaryClass(createEmptyPlayerCharacterRecord({ name: "Wizard Gear" }), "class.wizard");
    record = selectFoundation(record, "subclass.wizard.school-of-knowledge.foundation");
    writeCharacterRecords(localStorage, [record]);
    render(<PlayerCharacterBuilderContainer language="en" characterId={record.id} />);
    const carrier = await screen.findByLabelText(/What carries your spells/);
    fireEvent.change(carrier, { target: { value: "Tarot cards" } });
    fireEvent.blur(carrier);
    fireEvent.click(screen.getByText("Suggested for this Class"));
    fireEvent.click(screen.getByRole("button", { name: "Apply suggested Equipment" }));
    await waitFor(() => {
      const saved = readCharacterRecords(localStorage)[0];
      expect(saved.creation.spellCarrier).toBe("Tarot cards");
      expect(saved.creation.equipment.primaryWeaponId).not.toBeNull();
    });
  });

  it("keeps an existing rules-bearing item visible after Sheet reload without adding an action", async () => {
    const record = createEmptyPlayerCharacterRecord({ name: "Relic Test" });
    record.equipment.push({ id: "relic-1", definitionId: "equipment.loot.bolster-relic", equippedSlot: null });
    writeCharacterRecords(localStorage, [record]);
    const props = { language: "en" as const, characterId: record.id, definitions: { equipment: equipmentDefinitions } };
    const showCarried = async () =>
      fireEvent.click(
        within(await screen.findByRole("group", { name: "Item location" })).getByRole(
          "button",
          { name: /^Inventory/ },
        ),
      );
    const view = render(<PlayerCharacterContainer {...props} />);
    await showCarried();
    expect(await screen.findByText("Bolster Relic")).not.toBeNull();
    expect(screen.getByText(/You gain a \+1 bonus to your Strength/)).not.toBeNull();
    expect(screen.queryByRole("button", { name: /Activate Bolster Relic/i })).toBeNull();
    view.unmount();
    render(<PlayerCharacterContainer {...props} />);
    await showCarried();
    expect(await screen.findByText("Bolster Relic")).not.toBeNull();
  });

  it("authors one persistent Mixed Ancestry instance with a correctable custom name", async () => {
    navigationState.query = "section=heritage";
    const record = createEmptyPlayerCharacterRecord({ name: "Mixed Test" });
    writeCharacterRecords(localStorage, [record]);

    const view = render(
      <PlayerCharacterBuilderContainer
        language="en"
        characterId={record.id}
      />,
    );

    fireEvent.click(await screen.findByLabelText("Mixed Ancestry"));
    fireEvent.change(screen.getByLabelText("Top feature source"), {
      target: { value: "ancestry.giant" },
    });
    fireEvent.change(screen.getByLabelText("Bottom feature source"), {
      target: { value: "ancestry.halfling" },
    });
    fireEvent.change(screen.getByLabelText("Mixed Ancestry name (optional)"), {
      target: { value: "Giantfoot" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Confirm Mixed Ancestry" }),
    );

    await waitFor(() => {
      const stored = readCharacterRecords(localStorage)[0];
      expect(stored.creation.ancestry?.kind).toBe("mixed");
      const instance = stored.cards.find(
        (card) => card.id === stored.creation.ancestry?.cardInstanceId,
      );
      expect(instance?.composition).toMatchObject({
        name: "Giantfoot",
        top: { definitionId: "ancestry.giant", featureId: "endurance" },
        bottom: {
          definitionId: "ancestry.halfling",
          featureId: "internal-compass",
        },
      });
    });

    const prior = readCharacterRecords(localStorage)[0];
    fireEvent.change(screen.getByLabelText("Bottom feature source"), {
      target: { value: "ancestry.giant" },
    });
    expect(
      screen.getByText(
        "Top and bottom must come from different ancestries.",
      ),
    ).not.toBeNull();
    expect(
      screen
        .getByRole("button", { name: "Confirm Mixed Ancestry" })
        .hasAttribute("disabled"),
    ).toBe(true);
    expect(readCharacterRecords(localStorage)[0]).toEqual(prior);

    view.unmount();
    render(
      <PlayerCharacterBuilderContainer
        language="en"
        characterId={record.id}
      />,
    );
    expect(
      (await screen.findByLabelText(
        "Mixed Ancestry name (optional)",
      ) as HTMLInputElement).value,
    ).toBe("Giantfoot");
  });

  it("completes Shapeshifter in the Builder without a form and changes shape from the Sheet module", async () => {
    navigationState.query = "section=heritage";
    let record = createEmptyPlayerCharacterRecord({ name: "Changing Skin" });
    record = selectSingleAncestry(record, "ancestry.drakona");
    writeCharacterRecords(localStorage, [record]);
    const view = render(<PlayerCharacterBuilderContainer language="en" characterId={record.id} />);

    const transformationSection = await screen.findByRole("region", { name: "Transformation" });
    fireEvent.change(within(transformationSection).getByLabelText("Transformation"), {
      target: { value: "transformation.shapeshifter" },
    });
    expect(within(transformationSection).getByText("Only Skin Deep")).not.toBeNull();
    fireEvent.click(within(transformationSection).getByRole("button", { name: "Confirm choice" }));
    await waitFor(() => expect(readCharacterRecords(localStorage)[0].creation.transformationCardInstanceId).not.toBeNull());
    expect(within(transformationSection).queryByLabelText("Choose the Ancestry feature in effect")).toBeNull();
    expect(within(transformationSection).getByText(/Use Change Shape on the Character Sheet/)).not.toBeNull();
    const ancestryOf = () => {
      const saved = readCharacterRecords(localStorage)[0];
      return saved.cards.find((card) => card.id === saved.creation.ancestry?.cardInstanceId);
    };
    expect(ancestryOf()?.shapeshifterFeature).toBeNull();
    view.unmount();

    render(<PlayerCharacterContainer language="en" characterId={record.id} definitions={{ equipment: equipmentDefinitions }} />);
    await openSheetCard("Shapeshifter");
    expect(await screen.findByText("Original form: Drakona")).not.toBeNull();
    const trigger = screen.getByRole("button", { name: "Change Shape" });
    fireEvent.click(trigger);
    let dialog = screen.getByRole("dialog", { name: "Change Shape" });
    expect(within(dialog).queryByRole("button", { name: "Return to original form" })).toBeNull();
    const assume = () => within(dialog).getByRole("button", { name: "Assume this form" }) as HTMLButtonElement;
    expect(assume().disabled).toBe(true);
    fireEvent.click(within(dialog).getByRole("button", { name: "Elf" }));
    expect(assume().disabled).toBe(true);
    fireEvent.click(within(dialog).getByRole("radio", { name: /Celestial Trance/ }));
    expect(ancestryOf()?.shapeshifterFeature).toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Change Shape" })).toBeNull();
    expect(ancestryOf()?.shapeshifterFeature).toBeNull();
    expect(document.activeElement).toBe(trigger);

    fireEvent.click(trigger);
    dialog = screen.getByRole("dialog", { name: "Change Shape" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Elf" }));
    fireEvent.click(within(dialog).getByRole("radio", { name: /Celestial Trance/ }));
    fireEvent.click(assume());
    await waitFor(() => expect(ancestryOf()?.shapeshifterFeature).toEqual({ definitionId: "ancestry.elf", featureId: "celestial-trance" }));
    expect(screen.queryByRole("dialog", { name: "Change Shape" })).toBeNull();
    expect(screen.getByText("Assumed form: Elf · Celestial Trance")).not.toBeNull();
    await openSheetCard("Drakona");
    const ancestryCard = (await screen.findByRole("heading", { name: "Drakona", level: 3 })).closest("article")!;
    expect(within(ancestryCard).getAllByText("Suspended while you hold an assumed form")).toHaveLength(2);
    expect(within(ancestryCard).getByText("Assumed form · Elf")).not.toBeNull();

    await openSheetCard("Shapeshifter");
    fireEvent.click(screen.getByRole("button", { name: "Change Shape" }));
    dialog = screen.getByRole("dialog", { name: "Change Shape" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Return to original form" }));
    await waitFor(() => expect(ancestryOf()?.shapeshifterFeature).toBeNull());
    expect(screen.getByText("Original form: Drakona")).not.toBeNull();
    expect(screen.queryByText("Suspended while you hold an assumed form")).toBeNull();
  });

  it("routes attained Levels and persists a legal correction in its exact ledger slot", async () => {
    navigationState.query = "section=level-up&level=3";
    const record = createTestPlayerCharacterRecord(3);
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterBuilderContainer
        language="en"
        characterId={record.id}
      />,
    );

    expect(await screen.findByText("Level 3 · Tier 2")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: /^Level 2/ }).getAttribute("href"),
    ).toBe(`/personaje/${record.id}/crear?section=level-up&level=2`);
    expect(
      screen.getByRole("link", { name: /^Level 3/ }).getAttribute("aria-current"),
    ).toBe("page");

    fireEvent.click(screen.getAllByRole("button", { name: "Select Gain a Hit Point slot · Tier 2" })[0]);

    await waitFor(() => {
      const stored = readCharacterRecords(localStorage)[0];
      expect(
        stored.progression.levels.find((entry) => entry.level === 3)
          ?.advancements[0],
      ).toEqual({ kind: "hitPoints", sourceTier: 2 });
      expect(
        stored.progression.levels.find((entry) => entry.level === 2)
          ?.advancements[0],
      ).toBeNull();
    });

    // Back on the finished slot, a card states what was chosen.
    fireEvent.click(
      screen.getByRole("button", { name: /^Advancement slot 1/ }),
    );
    expect(screen.getByRole("status").textContent).toContain(
      "Advancement confirmed · Gain a Hit Point slot",
    );
  });

  it("authors Multiclass subrequirements with explicit source-Tier provenance", async () => {
    navigationState.query = "section=level-up&level=5";
    const record = createTestPlayerCharacterRecord(5);
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterBuilderContainer
        language="en"
        characterId={record.id}
      />,
    );

    fireEvent.click((await screen.findAllByRole("button", { name: "Select Multiclass · Tier 3" }))[0]);

    // One confirmation, enabled only when the three choices are made.
    const confirm = () => {
      const foundation = screen.getByLabelText("Foundation");
      return screen
        .getAllByRole("button", { name: "Confirm selection" })
        .find(
          (button) =>
            foundation.compareDocumentPosition(button) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        )!;
    };
    fireEvent.change(screen.getByLabelText("Secondary Class"), {
      target: { value: "class.seraph" },
    });
    expect(confirm()).toHaveProperty("disabled", true);
    fireEvent.change(screen.getByLabelText("Additional Domain"), {
      target: { value: "Valor" },
    });
    expect(confirm()).toHaveProperty("disabled", true);
    fireEvent.change(screen.getByLabelText("Foundation"), {
      target: { value: "subclass.seraph.divine-wielder.foundation" },
    });
    expect(screen.queryByRole("button", { name: /^Save / })).toBeNull();
    fireEvent.click(confirm());

    const storedSelection = () => {
      const stored = readCharacterRecords(localStorage)[0];
      const selection = stored.progression.levels.find(
        (entry) => entry.level === 5,
      )?.advancements[0];
      return {
        selection,
        foundation: stored.cards.find(
          (card) =>
            card.id ===
            (selection?.kind === "multiclass"
              ? selection.foundationCardInstanceId
              : null),
        )?.definitionId,
      };
    };
    await waitFor(() => {
      expect(storedSelection().selection).toMatchObject({
        kind: "multiclass",
        sourceTier: 3,
        domain: "Valor",
      });
      expect(storedSelection().foundation).toBe(
        "subclass.seraph.divine-wielder.foundation",
      );
    });

    // The finished Advancements module closed itself; reopen it to review.
    // Multiclass fills both slots and counts as the Level's two Advancements.
    const advancements = screen.getByRole("button", {
      name: /Advancements · 2\/2/,
    });
    expect(advancements.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(advancements);
    const summary = screen.getByRole("status");
    expect(summary.textContent).toContain("Advancement confirmed · Multiclass");
    expect(summary.textContent).toContain("Valor");
    expect(screen.queryByRole("button", { name: /^Clear Secondary/ })).toBeNull();
    expect(confirm()).toHaveProperty("disabled", true);

    // Changing a dropdown and confirming again overwrites the choice.
    fireEvent.change(screen.getByLabelText("Foundation"), {
      target: { value: "subclass.seraph.winged-sentinel.foundation" },
    });
    fireEvent.click(confirm());
    await waitFor(() => {
      expect(storedSelection().foundation).toBe(
        "subclass.seraph.winged-sentinel.foundation",
      );
    });
  });

  it("moves freely between Levels, hiding and restoring higher Levels", async () => {
    navigationState.query = "section=start";
    const record = createTestPlayerCharacterRecord(5);
    record.progression.levels[3].advancements[0] = {
      kind: "hitPoints",
      sourceTier: 3,
    };
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterBuilderContainer
        language="en"
        characterId={record.id}
      />,
    );

    const level = (await screen.findByLabelText("Level")) as HTMLSelectElement;
    fireEvent.change(level, { target: { value: "3" } });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await waitFor(() => {
      const stored = readCharacterRecords(localStorage)[0];
      expect(stored.level).toBe(3);
      expect(stored.progression.levels.map((entry) => entry.level)).toEqual([
        2, 3,
      ]);
      expect(
        stored.dormantProgression.levels.map((entry) => entry.level),
      ).toEqual([4, 5]);
    });
    expect(level.value).toBe("3");
    expect(
      screen.getByText(/Levels 4–5 saved and hidden/),
    ).not.toBeNull();
    expect(screen.getByText("Levels 4–5 hidden and saved")).not.toBeNull();

    fireEvent.change(level, { target: { value: "5" } });
    await waitFor(() => {
      const stored = readCharacterRecords(localStorage)[0];
      expect(stored.level).toBe(5);
      expect(stored.progression.levels[3].advancements[0]).toEqual({
        kind: "hitPoints",
        sourceTier: 3,
      });
      expect(stored.dormantProgression.levels).toEqual([]);
    });
    expect(screen.queryByText(/saved and hidden/)).toBeNull();
    expect(screen.getByText("Levels 4–5 restored")).not.toBeNull();
  });

  it("shows repository recovery instead of replacing malformed raw data", async () => {
    localStorage.setItem(CHARACTER_STORAGE_KEY, "{");
    const record = createEmptyPlayerCharacterRecord({ name: "Hidden" });

    await act(async () => {
      render(
        <PlayerCharacterBuilderContainer
          language="en"
          characterId={record.id}
        />,
      );
    });

    expect(
      (
        await screen.findByText("Saved data needs recovery before editing.")
      ).textContent,
    ).toBe("Saved data needs recovery before editing.");
    expect(localStorage.getItem(CHARACTER_STORAGE_KEY)).toBe("{");
  });

  it("loads the exact routed record on the Character Sheet and links back to its Builder", async () => {
    const first = createEmptyPlayerCharacterRecord({ name: "Sheet One" });
    const second = createEmptyPlayerCharacterRecord({ name: "Sheet Two" });
    writeCharacterRecords(localStorage, [first, second]);

    render(
      <PlayerCharacterContainer
        language="en"
        characterId={second.id}
        definitions={{ equipment: equipmentDefinitions }}
      />,
    );

    await screen.findByText("Sheet Two");
    expect(screen.queryByText("Sheet One")).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "Edit character" })
        .getAttribute("href"),
    ).toBe(`/personaje/${second.id}/crear`);
  });

  it("renders one Mixed Ancestry card with both localized source positions on the Sheet", async () => {
    let record = createEmptyPlayerCharacterRecord({ name: "Mixed Sheet" });
    record = selectPrimaryClass(record, "class.sorcerer");
    record = selectFoundation(
      record,
      "subclass.sorcerer.primal-origin.foundation",
    );
    record = selectMixedAncestry(record, {
      topDefinitionId: "ancestry.giant",
      bottomDefinitionId: "ancestry.halfling",
      name: "Giantfoot",
    });
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterContainer
        language="es"
        characterId={record.id}
        definitions={{ equipment: equipmentDefinitions }}
      />,
    );

    expect((await screen.findAllByText("Giantfoot")).length).toBeGreaterThan(0);
    await openSheetCard("Giantfoot");
    expect(screen.getByText("Orígenes de Ascendencia")).not.toBeNull();
    expect(screen.getByText(/Rasgo superior: Gigante/)).not.toBeNull();
    expect(screen.getByText(/Rasgo inferior: Mediano/)).not.toBeNull();
    expect(screen.getAllByText("Aguante").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Brújula interna").length).toBeGreaterThan(0);
    expect(screen.queryByText("Envergadura")).toBeNull();
    expect(screen.queryByText("Traesuertes")).toBeNull();
  });

  it("labels a Shapeshifter's selected bottom Mixed Ancestry feature correctly", async () => {
    let record = createEmptyPlayerCharacterRecord({ name: "Scaleheart" });
    record = selectMixedAncestry(record, {
      topDefinitionId: "ancestry.drakona",
      bottomDefinitionId: "ancestry.dwarf",
      name: "Scaleheart",
    });
    record = selectTransformation(record, "transformation.shapeshifter");
    record = selectShapeshifterFeature(record, {
      definitionId: "ancestry.dwarf",
      featureId: "increased-fortitude",
    });
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterContainer
        language="en"
        characterId={record.id}
        definitions={{ equipment: equipmentDefinitions }}
      />,
    );

    await openSheetCard("Scaleheart");
    const cardHeading = await screen.findByRole("heading", { name: "Scaleheart", level: 3 });
    const ancestryCard = cardHeading.closest("article");
    expect(ancestryCard).not.toBeNull();
    const bottom = within(ancestryCard!).getByText("Bottom feature", { exact: true }).closest("section")!;
    expect(within(bottom).getByText("Assumed form · Dwarf")).not.toBeNull();
    expect(within(bottom).queryByText("Suspended while you hold an assumed form")).toBeNull();
    const top = within(ancestryCard!).getByText("Top feature", { exact: true }).closest("section")!;
    expect(within(top).getByText("Suspended while you hold an assumed form")).not.toBeNull();
  });
});
