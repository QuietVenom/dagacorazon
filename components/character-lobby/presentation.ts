import { PLAYER_CHARACTER_REFERENCE_ID } from "@/lib/player-character-reference-id";
import type { PlayerCharacterRecord } from "@/lib/player-character-record";
import { foldText } from "@/lib/text-search";

export type CharacterClassNames = Readonly<Record<string, string>>;

export function resolveCharacterClassName(
  record: PlayerCharacterRecord,
  classNames: CharacterClassNames,
): string | undefined {
  const classInstance = record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  );
  return classInstance ? classNames[classInstance.definitionId] : undefined;
}

export function getLobbyCharacters(
  records: readonly PlayerCharacterRecord[],
): PlayerCharacterRecord[] {
  return records
    .filter((record) => record.id !== PLAYER_CHARACTER_REFERENCE_ID)
    .toSorted((left, right) => right.id.localeCompare(left.id));
}

export const LOBBY_SORTS = ["recent", "favorites", "name", "level"] as const;
export type LobbySort = (typeof LOBBY_SORTS)[number];

export interface LobbyView {
  /** Text looked for in the character's name. */
  query: string;
  /** A class definition ID, or "all". */
  classId: string;
  /** A Level, or 0 for every Level. */
  level: number;
  /** Only the characters marked as favourites. */
  favoritesOnly: boolean;
  sort: LobbySort;
}

export const DEFAULT_LOBBY_VIEW: LobbyView = {
  query: "",
  classId: "all",
  level: 0,
  favoritesOnly: false,
  sort: "recent",
};

export function characterClassId(
  record: PlayerCharacterRecord,
): string | undefined {
  return record.cards.find(
    (card) => card.id === record.creation.classCardInstanceId,
  )?.definitionId;
}

/** The classes and Levels the listed characters have, for the filters. */
export function lobbyFilterOptions(
  characters: readonly PlayerCharacterRecord[],
  classNames: CharacterClassNames,
): { classes: { id: string; name: string }[]; levels: number[] } {
  const classIds = new Set(characters.flatMap((record) => characterClassId(record) ?? []));
  return {
    classes: [...classIds]
      .map((id) => ({ id, name: classNames[id] ?? id }))
      .toSorted((left, right) => left.name.localeCompare(right.name)),
    levels: [...new Set(characters.map((record) => record.level))].toSorted(
      (left, right) => left - right,
    ),
  };
}

/**
 * The characters a view shows, in its order. `characters` arrives newest
 * first, which is the "recent" order; by Level reads highest first, and every
 * tie falls back to the name. "favorites" reads the favourites by name, then
 * the rest by name.
 */
export function applyLobbyView(
  characters: readonly PlayerCharacterRecord[],
  view: LobbyView,
  favorites: ReadonlySet<string> = new Set(),
): PlayerCharacterRecord[] {
  const needle = foldText(view.query.trim());
  const shown = characters.filter(
    (record) =>
      (needle === "" || foldText(record.identity.name).includes(needle)) &&
      (view.classId === "all" || characterClassId(record) === view.classId) &&
      (view.level === 0 || record.level === view.level) &&
      (!view.favoritesOnly || favorites.has(record.id)),
  );
  const byName = (left: PlayerCharacterRecord, right: PlayerCharacterRecord) =>
    left.identity.name.localeCompare(right.identity.name, undefined, {
      sensitivity: "base",
      numeric: true,
    });
  if (view.sort === "name") return shown.toSorted(byName);
  if (view.sort === "favorites") {
    return shown.toSorted(
      (left, right) =>
        Number(favorites.has(right.id)) - Number(favorites.has(left.id)) ||
        byName(left, right),
    );
  }
  if (view.sort === "level") {
    return shown.toSorted(
      (left, right) => right.level - left.level || byName(left, right),
    );
  }
  return shown;
}
