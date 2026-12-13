/**
 * Whether an object holds exactly the given keys: all of them and no other.
 * Stored entries with a closed shape (a custom object, a saved Beastform
 * build, a card's composition) are checked with it.
 */
export function hasOnlyKeys(value: object, keys: readonly string[]): boolean {
  const own = Object.keys(value);
  return own.length === keys.length && keys.every((key) => key in value);
}
