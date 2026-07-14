// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlayerCharacterBuilderContainer } from "@/components/player-character-builder/container";
import { PlayerCharacterContainer } from "@/components/player-character-container";
import {
  CHARACTER_STORAGE_KEY,
  writeCharacterRecords,
} from "@/lib/character-storage";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import { setCharacterLevel } from "@/lib/player-character-builder";
import { createEmptyPlayerCharacterRecord } from "@/lib/player-character-record";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/personaje",
}));

const definitions = { equipment: equipmentDefinitions };

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("Sheet notice for rule conflicts", () => {
  it("links to the Builder and keeps the Sheet rendered", async () => {
    const record = setCharacterLevel(createEmptyPlayerCharacterRecord({ name: "Sol" }), 2);
    record.progression.levels[0].advancements = [
      { kind: "proficiency", sourceTier: 2 },
      { kind: "proficiency", sourceTier: 2 },
    ];
    writeCharacterRecords(localStorage, [record]);

    render(
      <PlayerCharacterContainer language="es" characterId={record.id} definitions={definitions} />,
    );

    expect(
      await screen.findByText(/rompen una regla\. La hoja sigue funcionando/),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Corregir en el Creador" }).getAttribute("href"),
    ).toBe(`/personaje/${record.id}/crear`);
    expect(screen.getAllByText("Sol").length).toBeGreaterThan(0);
  });

  it("shows no notice when nothing breaks a rule", async () => {
    const record = createEmptyPlayerCharacterRecord({ name: "Luna" });
    writeCharacterRecords(localStorage, [record]);
    render(
      <PlayerCharacterContainer language="es" characterId={record.id} definitions={definitions} />,
    );
    await screen.findAllByText("Luna");
    expect(screen.queryByRole("link", { name: "Corregir en el Creador" })).toBeNull();
  });
});

describe("routes of a damaged character", () => {
  const seed = () => {
    const broken = { ...createEmptyPlayerCharacterRecord({ name: "Roto" }), houseRules: true };
    localStorage.setItem(CHARACTER_STORAGE_KEY, JSON.stringify([broken]));
    return broken.id;
  };

  it("explains the damage on the Sheet instead of reporting it missing", async () => {
    const id = seed();
    render(<PlayerCharacterContainer language="es" characterId={id} definitions={definitions} />);
    expect(await screen.findByRole("heading", { name: "Este personaje está dañado" })).toBeTruthy();
    expect(screen.getByText("Roto")).toBeTruthy();
  });

  it("explains the damage in the Builder", async () => {
    const id = seed();
    render(<PlayerCharacterBuilderContainer language="es" characterId={id} />);
    expect(await screen.findByRole("heading", { name: "Este personaje está dañado" })).toBeTruthy();
  });
});

describe("notice for a card moved to the Vault", () => {
  it("does not mention a rest outside one", async () => {
    const record = createEmptyPlayerCharacterRecord({ name: "Luna" });
    record.cards = [
      ...record.cards,
      createCharacterCardInstance({
        id: "rune-ward",
        definitionId: "domain.arcana.rune-ward",
        location: { kind: "domain", zone: "loadout" },
      }),
    ];
    writeCharacterRecords(localStorage, [record]);
    render(
      <PlayerCharacterContainer language="es" characterId={record.id} definitions={definitions} />,
    );

    fireEvent.click(
      (await screen.findAllByRole("button", { name: "Gestionar Equipamiento y Bóveda" }))[0],
    );
    const dialog = within(screen.getByRole("dialog"));
    fireEvent.click(dialog.getByRole("button", { name: /Rune Ward|Guarda rúnica/i }));
    fireEvent.click(dialog.getByRole("button", { name: "Mover a la Bóveda" }));

    expect(screen.getAllByText("Carta movida a la Bóveda.").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Organización gratuita del descanso/)).toBeNull();
  });
});
