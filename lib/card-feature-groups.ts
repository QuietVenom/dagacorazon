import type { CardFamily } from "@/lib/card-types";

/**
 * Reading order of the always-active cards: who the character is, then what
 * they trained as. Any other family (a Transformation, a Domain Card that is
 * always active) follows the Subclass cards.
 */
const FEATURE_FAMILY_ORDER: readonly CardFamily[] = [
  "ancestry",
  "community",
  "class",
  "subclass",
];

/**
 * Orders the always-active cards as Ancestry, Community, Class, Subclass,
 * then everything else. Within one family the given order is kept: it is the
 * order of the character's record, so cards read in the order they were
 * obtained (Foundation, Specialization, Mastery; a multiclass card after the
 * cards the character already had).
 */
export function orderFeatureCards<T>(
  entries: readonly T[],
  familyOf: (entry: T) => CardFamily,
): T[] {
  const rank = (entry: T) => {
    const index = FEATURE_FAMILY_ORDER.indexOf(familyOf(entry));
    return index === -1 ? FEATURE_FAMILY_ORDER.length : index;
  };
  return entries
    .map((entry, index) => ({ entry, index, rank: rank(entry) }))
    .sort((left, right) => left.rank - right.rank || left.index - right.index)
    .map(({ entry }) => entry);
}
