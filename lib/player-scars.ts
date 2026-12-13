/**
 * Scars (SRD, "Death"): a character who avoids death may gain a scar, which
 * permanently crosses out a Hope slot. The player owns the mark: the Sheet
 * never adds one from a roll, and a scar the table restores is removed by
 * hand.
 */

/** Hope slots of a character before any scar or modifier. */
export const HOPE_SLOTS = 6;

/** A character whose every Hope slot is crossed out ends their journey. */
export const SCAR_LIMIT = HOPE_SLOTS;

export function isScarCount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= SCAR_LIMIT
  );
}

export function clampScars(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(SCAR_LIMIT, Math.max(0, Math.trunc(value)));
}
