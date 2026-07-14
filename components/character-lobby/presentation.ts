import { PLAYER_CHARACTER_REFERENCE_ID } from "@/lib/player-character-reference-id";
import type { PlayerCharacterRecord } from "@/lib/player-character-record";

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
