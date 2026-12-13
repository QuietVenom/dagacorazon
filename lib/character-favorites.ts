import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * The characters the player marked as favourites in this browser. It is a
 * preference of the list, kept apart from the characters: it is not part of
 * a record and does not travel in a character file.
 */
export const CHARACTER_FAVORITES_KEY = "dagacorazon.character-favorites";
const FAVORITES_EVENT = "dagacorazon:character-favorites";

export function parseCharacterFavorites(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? [...new Set(value.filter((item): item is string => typeof item === "string"))]
      : [];
  } catch {
    return [];
  }
}

export function toggleCharacterFavorite(
  favorites: readonly string[],
  characterId: string,
): string[] {
  return favorites.includes(characterId)
    ? favorites.filter((id) => id !== characterId)
    : [...favorites, characterId];
}

function subscribe(onChange: () => void): () => void {
  const storageHandler = (event: StorageEvent) => {
    if (event.key === CHARACTER_FAVORITES_KEY) onChange();
  };
  window.addEventListener("storage", storageHandler);
  window.addEventListener(FAVORITES_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", storageHandler);
    window.removeEventListener(FAVORITES_EVENT, onChange);
  };
}

const clientSnapshot = (): string | null =>
  window.localStorage.getItem(CHARACTER_FAVORITES_KEY);
const serverSnapshot = (): null => null;

export function useCharacterFavorites(): {
  favorites: ReadonlySet<string>;
  toggle: (characterId: string) => void;
} {
  const raw = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const favorites = useMemo(() => new Set(parseCharacterFavorites(raw)), [raw]);
  const toggle = useCallback((characterId: string) => {
    const next = toggleCharacterFavorite(
      parseCharacterFavorites(clientSnapshot()),
      characterId,
    );
    window.localStorage.setItem(CHARACTER_FAVORITES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(FAVORITES_EVENT));
  }, []);
  return { favorites, toggle };
}
