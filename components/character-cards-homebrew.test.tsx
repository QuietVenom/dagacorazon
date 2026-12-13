// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CharacterCard } from "@/components/character-lobby/character-card";
import { CharacterRepairReport } from "@/components/resources/character-sections";
import { LanguageProvider } from "@/lib/i18n";
import { PlayerCharacterContainer } from "@/components/player-character-container";
import { readCharacterRecords, writeCharacterRecords } from "@/lib/character-storage";
import { assessPlayerCharacter } from "@/lib/player-character-assessment";
import { addHomebrewDomainCard } from "@/lib/player-character-homebrew";
import {
  createEmptyPlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/personaje",
}));

const definitions = createTestPlayerCharacterDefinitions();

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

/** Aster Vale: Pick and Pull in the Vault by the rules, Book of Ava as homebrew. */
function characterWithHomebrew(): PlayerCharacterRecord {
  return addHomebrewDomainCard(
    createTestPlayerCharacterRecord(),
    "domain.codex.book-of-ava",
  ).record;
}

const open = async (record: PlayerCharacterRecord) => {
  writeCharacterRecords(localStorage, [record]);
  render(
    <PlayerCharacterContainer language="en" characterId={record.id} definitions={definitions} />,
  );
  await screen.findAllByText("Aster Vale");
};

const stored = () => readCharacterRecords(localStorage)[0];

const vaultCards = () =>
  within(screen.getByRole("group", { name: "Domain Cards in the Vault" }));

describe("homebrew cards on the Sheet", () => {
  it("tags only the homebrew card and joins the tag to its name", async () => {
    await open(characterWithHomebrew());
    const vault = vaultCards();
    expect(vault.getByRole("article", { name: "Book of Ava Homebrew" })).toBeTruthy();
    expect(vault.getByRole("article", { name: "Pick and Pull" })).toBeTruthy();
    expect(
      within(vault.getByRole("article", { name: "Pick and Pull" })).queryByText("Homebrew"),
    ).toBeNull();
  });

  it("filters the Vault to its homebrew cards", async () => {
    await open(characterWithHomebrew());
    fireEvent.click(
      within(screen.getByRole("group", { name: "Filter by source" })).getByRole(
        "button",
        { name: "Homebrew" },
      ),
    );
    const vault = vaultCards();
    expect(vault.getAllByRole("article")).toHaveLength(1);
    expect(vault.getByRole("article", { name: "Book of Ava Homebrew" })).toBeTruthy();
  });

  it("offers no source filter without homebrew in the Vault", async () => {
    const record = characterWithHomebrew();
    await open({
      ...record,
      cards: record.cards.filter(
        (card) => card.definitionId !== "domain.codex.book-of-ava",
      ),
      homebrew: { vault: [] },
    });
    expect(screen.queryByRole("group", { name: "Filter by source" })).toBeNull();
  });

  it("removes a homebrew card after confirmation, and only a homebrew card", async () => {
    await open(characterWithHomebrew());
    const vault = vaultCards();
    expect(
      within(vault.getByRole("article", { name: "Pick and Pull" })).queryByRole("button", {
        name: "Remove homebrew card",
      }),
    ).toBeNull();

    const remove = () =>
      fireEvent.click(
        within(
          vaultCards().getByRole("article", { name: "Book of Ava Homebrew" }),
        ).getByRole("button", { name: "Remove homebrew card" }),
      );

    remove();
    const dialog = within(screen.getByRole("alertdialog", { name: "Remove Book of Ava?" }));
    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(stored().homebrew.vault).toHaveLength(1);

    remove();
    fireEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove card" }),
    );
    expect(stored().homebrew.vault).toEqual([]);
    expect(
      stored().cards.some((card) => card.definitionId === "domain.codex.book-of-ava"),
    ).toBe(false);
    expect(vaultCards().queryByRole("article", { name: /Book of Ava/ })).toBeNull();
    expect(screen.getAllByText("Book of Ava removed from the character.").length).toBeGreaterThan(0);
  });
});

describe("module to add a Domain Card", () => {
  const openPicker = async () => {
    await open(characterWithHomebrew());
    fireEvent.click(screen.getAllByRole("button", { name: "Add Domain Card" })[0]);
    return within(screen.getByRole("dialog", { name: "Add Domain Card" }));
  };
  const results = (dialog: ReturnType<typeof within>) =>
    within(dialog.getByRole("region", { name: "Domain Cards" }));

  it("states that the cards are homebrew and filters by Domain, Level, type, and name", async () => {
    const dialog = await openPicker();
    expect(dialog.getByText(/Cards added here are homebrew/)).toBeTruthy();
    const total = results(dialog).getAllByRole("button").length;
    expect(total).toBeGreaterThan(100);

    fireEvent.click(
      within(dialog.getByRole("group", { name: "Filter by domain" })).getByRole("button", {
        name: "Codex",
      }),
    );
    const codex = results(dialog).getAllByRole("button").length;
    expect(codex).toBeLessThan(total);

    fireEvent.click(
      within(dialog.getByRole("group", { name: "Filter by level" })).getByRole("button", {
        name: "1",
      }),
    );
    fireEvent.click(
      within(dialog.getByRole("group", { name: "Filter by type" })).getByRole("button", {
        name: "Grimoire",
      }),
    );
    const names = results(dialog)
      .getAllByRole("button")
      .map((button) => button.textContent);
    expect(names.length).toBeLessThan(codex);
    expect(names.every((name) => name?.includes("Codex"))).toBe(true);

    fireEvent.change(dialog.getByRole("searchbox", { name: "Search by name" }), {
      target: { value: "no such card" },
    });
    expect(dialog.getByText("No Domain Card matches these filters.")).toBeTruthy();
  });

  it("adds a card, keeps the module open, and marks it as owned", async () => {
    const dialog = await openPicker();
    fireEvent.change(dialog.getByRole("searchbox", { name: "Search by name" }), {
      target: { value: "arcane refl" },
    });
    fireEvent.click(results(dialog).getByRole("button", { name: /Arcane Reflection/ }));
    fireEvent.click(dialog.getByRole("button", { name: "Add to Vault" }));

    expect(stored().homebrew.vault.map((entry) => entry.definitionId)).toEqual([
      "domain.codex.book-of-ava",
      "domain.arcana.arcane-reflection",
    ]);
    expect(
      screen.getAllByText("Arcane Reflection added to the Vault as homebrew.").length,
    ).toBeGreaterThan(0);
    expect(screen.getByRole("dialog", { name: "Add Domain Card" })).toBeTruthy();
    expect(
      results(dialog).getByRole("button", { name: /Arcane Reflection.*Owned/ }),
    ).toBeTruthy();

    // Pressing again adds nothing and says why.
    fireEvent.click(dialog.getByRole("button", { name: "Add to Vault" }));
    expect(stored().homebrew.vault).toHaveLength(2);
    expect(dialog.getByText("The character already owns this card.")).toBeTruthy();
    expect(
      vaultCards().getByRole("article", { name: "Arcane Reflection Homebrew" }),
    ).toBeTruthy();
  });
});

describe("character list", () => {
  const entry = (record: PlayerCharacterRecord) =>
    render(
      <CharacterCard
        record={record}
        language="en"
        classNames={{}}
        summary={assessPlayerCharacter(record, definitions).summary}
        favorite={false}
        onToggleFavorite={vi.fn()}
        cloneBlocked={false}
        onClone={vi.fn()}
        onDownload={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

  it("tags a character that has homebrew content", () => {
    entry(characterWithHomebrew());
    expect(screen.getByText("Homebrew")).toBeTruthy();
  });

  it("shows no tag without homebrew", () => {
    entry(createEmptyPlayerCharacterRecord({ name: "Sol" }));
    expect(screen.queryByText("Homebrew")).toBeNull();
  });
});

describe("loading report for a card nothing vouches for", () => {
  const entry = (id: string, keepable: boolean) => ({
    kind: "unvouched-card" as const,
    path: `cards.${id}`,
    definitionId: `domain.codex.${id}`,
    original: {},
    cardInstanceId: id,
    keepable,
  });
  const show = (onConfirm: (kept: string[]) => void) =>
    render(
      <LanguageProvider initialLanguage="en">
        <CharacterRepairReport
          name="Luna"
          report={[entry("book-of-ava", true), entry("extra", false)]}
          onConfirm={onConfirm}
          onCancel={vi.fn()}
        />
      </LanguageProvider>,
    );

  it("offers to keep a Domain Card as homebrew and reports the choice", () => {
    const onConfirm = vi.fn();
    show(onConfirm);
    expect(screen.getByText(/can be kept as homebrew/)).toBeTruthy();
    // Only the card that may be kept has the choice.
    expect(screen.getAllByRole("checkbox", { name: "Keep as homebrew" })).toHaveLength(1);

    fireEvent.click(screen.getByRole("checkbox", { name: "Keep as homebrew" }));
    fireEvent.click(
      screen.getByRole("button", {
        name: "Import, keep the marked ones, leave out the rest",
      }),
    );
    expect(onConfirm).toHaveBeenCalledWith(["book-of-ava"]);
  });

  it("imports without the card when nothing is marked", () => {
    const onConfirm = vi.fn();
    show(onConfirm);
    fireEvent.click(screen.getByRole("button", { name: "Import without these" }));
    expect(onConfirm).toHaveBeenCalledWith([]);
  });
});
