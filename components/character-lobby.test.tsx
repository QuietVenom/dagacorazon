// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CharacterLobby } from "@/components/character-lobby/lobby";
import {
  CHARACTER_STORAGE_KEY,
  writeCharacterRecords,
} from "@/lib/character-storage";
import {
  createEmptyPlayerCharacterRecord,
  PLAYER_CHARACTER_REFERENCE_RECORD,
} from "@/lib/player-character-record";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import { readCharacterRecordsResult } from "@/lib/character-storage";
import { setCharacterLevel } from "@/lib/player-character-builder";

const stored = () => readCharacterRecordsResult(window.localStorage);
const card = (name: string) =>
  screen.getByRole("heading", { name, level: 3 }).closest("article")!;

const classNames = { "class.sorcerer": "Sorcerer" };

beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

describe("CharacterLobby", () => {
  it("presents creation first and does not seed a reference character", async () => {
    render(<CharacterLobby language="en" classNames={classNames} />);

    expect(
      screen.getByRole("link", { name: /Create a character/i }).getAttribute("href"),
    ).toBe("/personaje/nuevo");
    await screen.findByRole("heading", { name: "No characters yet" });
    expect(window.localStorage.getItem(CHARACTER_STORAGE_KEY)).toBeNull();
  });

  it("does not present the canonical reference record as a player character", async () => {
    writeCharacterRecords(window.localStorage, [PLAYER_CHARACTER_REFERENCE_RECORD]);

    render(<CharacterLobby language="es" classNames={classNames} />);

    await screen.findByRole("heading", { name: "Aún no hay personajes" });
    expect(screen.queryByText("Dakute")).toBeNull();
  });

  it("lists locally created characters with Sheet and Builder destinations", async () => {
    const record = createEmptyPlayerCharacterRecord({ name: "Luna", level: 3 });
    const classInstance = createCharacterCardInstance({
      id: "luna-class",
      definitionId: "class.sorcerer",
      location: { kind: "always" },
    });
    record.cards.push(classInstance);
    record.creation.classCardInstanceId = classInstance.id;
    writeCharacterRecords(window.localStorage, [record]);

    render(<CharacterLobby language="es" classNames={classNames} />);

    await waitFor(() => {
      expect(
        screen
          .getByRole("link", { name: "Abrir hoja de personaje: Luna" })
          .getAttribute("href"),
      ).toBe(`/personaje/${record.id}`);
    });
    expect(
      screen
        .getByRole("link", { name: "Abrir Creador de personaje: Luna" })
        .getAttribute("href"),
    ).toBe(`/personaje/${record.id}/crear`);
    expect(screen.getByText("Nivel 3 · Sorcerer")).toBeTruthy();
  });

  it("keeps malformed storage in a visible recovery state", async () => {
    window.localStorage.setItem(CHARACTER_STORAGE_KEY, "not-json");

    render(<CharacterLobby language="pt" classNames={classNames} />);

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        name: "A recuperação dos personagens é necessária",
      }),
    ).toBeTruthy();
    expect(window.localStorage.getItem(CHARACTER_STORAGE_KEY)).toBe("not-json");
  });

  describe("clone, download and delete", () => {
    it("clones into a tagged independent character and blocks cloning the clone", async () => {
      const record = createEmptyPlayerCharacterRecord({ name: "Dakute", level: 2 });
      writeCharacterRecords(window.localStorage, [record]);
      render(<CharacterLobby language="es" classNames={classNames} />);

      fireEvent.click(await screen.findByRole("button", { name: "Clonar: Dakute" }));

      await screen.findByRole("heading", { name: "[Clon] Dakute" });
      const { records } = stored();
      expect(records.map((item) => item.identity.name).sort()).toEqual([
        "Dakute",
        "[Clon] Dakute",
      ]);
      expect(new Set(records.map((item) => item.id)).size).toBe(2);

      const blocked = screen.getByRole("button", { name: "Clonar: [Clon] Dakute" });
      expect(blocked).toHaveProperty("disabled", true);
      expect(within(card("[Clon] Dakute")).getByText(/Renómbralo para quitar la etiqueta/)).toBeTruthy();
      fireEvent.click(blocked);
      expect(stored().records).toHaveLength(2);

      // The original stays clonable; the second clone is numbered.
      fireEvent.click(screen.getByRole("button", { name: "Clonar: Dakute" }));
      await screen.findByRole("heading", { name: "[Clon] Dakute (2)" });
    });

    it("blocks a clone tagged in another language", async () => {
      writeCharacterRecords(window.localStorage, [
        createEmptyPlayerCharacterRecord({ name: "[Clone] Dakute" }),
      ]);
      render(<CharacterLobby language="es" classNames={classNames} />);
      expect(
        await screen.findByRole("button", { name: "Clonar: [Clone] Dakute" }),
      ).toHaveProperty("disabled", true);
    });

    it("deletes only after confirmation", async () => {
      const keep = createEmptyPlayerCharacterRecord({ name: "Luna" });
      const gone = createEmptyPlayerCharacterRecord({ name: "Sol" });
      writeCharacterRecords(window.localStorage, [keep, gone]);
      render(<CharacterLobby language="en" classNames={classNames} />);

      fireEvent.click(await screen.findByRole("button", { name: "Delete: Sol" }));
      const dialog = screen.getByRole("alertdialog");
      fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(stored().records).toHaveLength(2);

      fireEvent.click(screen.getByRole("button", { name: "Delete: Sol" }));
      fireEvent.click(
        within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete it" }),
      );
      await waitFor(() => expect(screen.queryByRole("heading", { name: "Sol" })).toBeNull());
      expect(stored().records.map((item) => item.id)).toEqual([keep.id]);
    });
  });

  describe("build status", () => {
    it("shows neutral progress for an unfinished character", async () => {
      writeCharacterRecords(window.localStorage, [
        createEmptyPlayerCharacterRecord({ name: "Luna" }),
      ]);
      render(<CharacterLobby language="en" classNames={classNames} />);
      await screen.findByRole("heading", { name: "Luna" });
      expect(within(card("Luna")).getByText(/^0\/\d+$/)).toBeTruthy();
      expect(within(card("Luna")).queryByText(/to fix in the Builder/)).toBeNull();
    });

    it("marks a character whose choices break a rule", async () => {
      const record = setCharacterLevel(createEmptyPlayerCharacterRecord({ name: "Sol" }), 2);
      record.progression.levels[0].advancements = [
        { kind: "proficiency", sourceTier: 2 },
        { kind: "proficiency", sourceTier: 2 },
      ];
      writeCharacterRecords(window.localStorage, [record]);
      render(<CharacterLobby language="en" classNames={classNames} />);
      await screen.findByRole("heading", { name: "Sol" });
      expect(within(card("Sol")).getByText(/\d+ to fix in the Builder/)).toBeTruthy();
    });
  });

  describe("damaged characters", () => {
    const seed = () => {
      const first = createEmptyPlayerCharacterRecord({ name: "Luna" });
      const second = createEmptyPlayerCharacterRecord({ name: "Sol" });
      const broken = {
        ...createEmptyPlayerCharacterRecord({ name: "Roto" }),
        houseRules: true,
      };
      window.localStorage.setItem(
        CHARACTER_STORAGE_KEY,
        JSON.stringify([first, broken, second]),
      );
      return { first, second, broken };
    };

    it("keeps the others usable and shows the damaged one with its problem", async () => {
      seed();
      render(<CharacterLobby language="es" classNames={classNames} />);

      await screen.findByRole("link", { name: "Abrir hoja de personaje: Luna" });
      screen.getByRole("link", { name: "Abrir hoja de personaje: Sol" });
      const damaged = card("Roto");
      expect(within(damaged).getByText("Este personaje está dañado")).toBeTruthy();
      expect(within(damaged).getByText(/invalid-character-record/)).toBeTruthy();
      expect(within(damaged).queryByRole("link")).toBeNull();
      within(damaged).getByRole("button", { name: "Descargar: Roto" });
    });

    it("saves beside a damaged character without touching its raw value", async () => {
      const { broken } = seed();
      render(<CharacterLobby language="es" classNames={classNames} />);

      fireEvent.click(await screen.findByRole("button", { name: "Clonar: Luna" }));
      await screen.findByRole("heading", { name: "[Clon] Luna" });

      const raw = JSON.parse(window.localStorage.getItem(CHARACTER_STORAGE_KEY)!);
      expect(raw).toHaveLength(4);
      expect(raw[1]).toEqual(JSON.parse(JSON.stringify(broken)));
    });

    it("deletes a damaged character on confirmation", async () => {
      const { first, second } = seed();
      render(<CharacterLobby language="es" classNames={classNames} />);

      fireEvent.click(await screen.findByRole("button", { name: "Borrar: Roto" }));
      fireEvent.click(
        within(screen.getByRole("alertdialog")).getByRole("button", { name: "Sí, borrar" }),
      );
      await waitFor(() => expect(screen.queryByText("Roto")).toBeNull());
      const result = stored();
      expect(result.damaged).toEqual([]);
      expect(result.records.map((item) => item.id)).toEqual([first.id, second.id]);
    });
  });
});
