import type { PlayerCharacterRecord } from "@/lib/player-character-record-types";

/**
 * Card instances the build's own sections vouch for: creation, the active
 * progression ledger, and feature-granted Domain Card choices.
 */
export function ruleCardReferences(record: PlayerCharacterRecord): Set<string> {
  const ids = new Set<string>();
  const add = (id: string | null) => {
    if (id) ids.add(id);
  };
  add(record.creation.classCardInstanceId);
  add(record.creation.foundationCardInstanceId);
  add(record.creation.ancestry?.cardInstanceId ?? null);
  add(record.creation.communityCardInstanceId);
  add(record.creation.transformationCardInstanceId);
  record.creation.domainCardInstanceIds.forEach(add);
  record.domainGrants.forEach((grant) => add(grant.cardInstanceId));
  for (const entry of record.progression.levels) {
    add(entry.domainCardInstanceId);
    for (const selection of entry.advancements) {
      if (selection?.kind === "domainCard" || selection?.kind === "subclass") {
        add(selection.cardInstanceId);
      } else if (selection?.kind === "multiclass") {
        add(selection.classCardInstanceId);
        add(selection.foundationCardInstanceId);
      }
    }
  }
  return ids;
}

/**
 * Every card instance a section of the record vouches for, by the rules or as
 * homebrew. An instance in `cards` that is not here belongs to nothing.
 */
export function allCardReferences(record: PlayerCharacterRecord): Set<string> {
  const ids = ruleCardReferences(record);
  for (const entry of record.homebrew.vault) {
    if (entry.cardInstanceId) ids.add(entry.cardInstanceId);
  }
  return ids;
}

/** Instances the player added outside the build rules. */
export function homebrewCardInstanceIds(
  record: Pick<PlayerCharacterRecord, "homebrew">,
): Set<string> {
  return new Set(
    record.homebrew.vault.flatMap((entry) =>
      entry.cardInstanceId ? [entry.cardInstanceId] : [],
    ),
  );
}

/**
 * Hands a card the character holds as homebrew over to the build rules: its
 * `homebrew.vault` entry is dropped and the same instance, with its place and
 * marks, is returned for a rules section to reference. Returns null when the
 * character does not hold that card as homebrew.
 */
export function claimHomebrewCard(
  record: PlayerCharacterRecord,
  definitionId: string,
): { record: PlayerCharacterRecord; instanceId: string } | null {
  const entry = record.homebrew.vault.find(
    (candidate) =>
      candidate.definitionId === definitionId &&
      record.cards.some((card) => card.id === candidate.cardInstanceId),
  );
  if (!entry) return null;
  return {
    record: {
      ...record,
      homebrew: {
        ...record.homebrew,
        vault: record.homebrew.vault.filter((candidate) => candidate !== entry),
      },
    },
    instanceId: entry.cardInstanceId,
  };
}
