import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOBBY_VIEW,
  applyLobbyView,
  lobbyFilterOptions,
} from "@/components/character-lobby/presentation";
import { paginate } from "@/components/ui/pagination";
import {
  parseCharacterFavorites,
  toggleCharacterFavorite,
} from "@/lib/character-favorites";
import type { PlayerCharacterRecord } from "@/lib/player-character-record";

const character = (name: string, level: number, classId?: string) =>
  ({
    id: name,
    level,
    identity: { name },
    creation: { classCardInstanceId: classId ? `${name}-class` : null },
    cards: classId ? [{ id: `${name}-class`, definitionId: classId }] : [],
  }) as unknown as PlayerCharacterRecord;

// Newest first, as the lobby receives them.
const characters = [
  character("Úrsula", 3, "class.wizard"),
  character("bruno", 10, "class.bard"),
  character("Ana 10", 3, "class.bard"),
  character("Ana 2", 1),
];
const names = (records: PlayerCharacterRecord[]) =>
  records.map((record) => record.identity.name);

describe("character lobby view", () => {
  it("keeps the newest-first order by default", () => {
    expect(names(applyLobbyView(characters, DEFAULT_LOBBY_VIEW))).toEqual([
      "Úrsula", "bruno", "Ana 10", "Ana 2",
    ]);
  });

  it("sorts by name ignoring case and accents, and by Level highest first", () => {
    expect(names(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, sort: "name" }))).toEqual([
      "Ana 2", "Ana 10", "bruno", "Úrsula",
    ]);
    expect(names(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, sort: "level" }))).toEqual([
      "bruno", "Ana 10", "Úrsula", "Ana 2",
    ]);
  });

  it("filters by name, class, and Level together", () => {
    expect(names(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, query: " ursu " }))).toEqual(["Úrsula"]);
    expect(names(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, classId: "class.bard" }))).toEqual(["bruno", "Ana 10"]);
    expect(names(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, classId: "class.bard", level: 3 }))).toEqual(["Ana 10"]);
    expect(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, query: "zzz" })).toEqual([]);
  });

  it("offers only the classes and Levels the characters have", () => {
    expect(
      lobbyFilterOptions(characters, { "class.bard": "Bard", "class.wizard": "Wizard" }),
    ).toEqual({
      classes: [
        { id: "class.bard", name: "Bard" },
        { id: "class.wizard", name: "Wizard" },
      ],
      levels: [1, 3, 10],
    });
  });
});

describe("favourite characters", () => {
  const favorites = new Set(["bruno", "Ana 2"]);

  it("puts favourites first by name, then the rest by name", () => {
    expect(
      names(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, sort: "favorites" }, favorites)),
    ).toEqual(["Ana 2", "bruno", "Ana 10", "Úrsula"]);
  });

  it("filters to favourites only, with the other filters", () => {
    expect(
      names(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, favoritesOnly: true }, favorites)),
    ).toEqual(["bruno", "Ana 2"]);
    expect(
      names(applyLobbyView(characters, { ...DEFAULT_LOBBY_VIEW, favoritesOnly: true, classId: "class.bard" }, favorites)),
    ).toEqual(["bruno"]);
  });

  it("reads and toggles the stored list, ignoring a damaged value", () => {
    expect(parseCharacterFavorites('["a","a",3,"b"]')).toEqual(["a", "b"]);
    expect(parseCharacterFavorites("{oops")).toEqual([]);
    expect(parseCharacterFavorites(null)).toEqual([]);
    expect(toggleCharacterFavorite(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleCharacterFavorite(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("paginate", () => {
  it("cuts a page and falls back to the last one when the list shrinks", () => {
    const items = [1, 2, 3, 4, 5];
    expect(paginate(items, 0, 2)).toEqual({ items: [1, 2], page: 0, pageCount: 3 });
    expect(paginate(items, 9, 2)).toEqual({ items: [5], page: 2, pageCount: 3 });
    expect(paginate([], 3, 2)).toEqual({ items: [], page: 0, pageCount: 1 });
  });
});
