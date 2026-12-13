import type {
  PlayerCharacterSheet,
  PlayerTraitKey,
  ResolvedPlayerStats,
} from "@/lib/player-character";

/** One Foundation the player may cast from on a roll, with its resolved trait. */
export interface SpellcastSourceChoice {
  instanceId: string;
  definitionId: string;
  label?: string;
  trait: PlayerTraitKey;
  value: number;
  recommended?: boolean;
}

/**
 * The Spellcast sources a roll offers, in one place for a card's roll and a
 * Companion's roll. The dice interface owns the choice: one source is used
 * directly, several open its selector with the unique highest recommended.
 */
export function resolveSpellcastSourceChoices(
  character: PlayerCharacterSheet,
  stats: ResolvedPlayerStats,
  available: readonly PlayerTraitKey[],
): SpellcastSourceChoice[] {
  const projected = character.spellcastSources?.filter(
    (source) =>
      source.value !== null && available.includes(source.trait) && stats[source.trait].available,
  );
  const candidates: SpellcastSourceChoice[] =
    projected && projected.length > 0
      ? projected.map((source) => ({
          instanceId: source.instanceId,
          definitionId: source.definitionId,
          label: source.label,
          trait: source.trait,
          value: stats[source.trait].value,
        }))
      : available
          .filter((trait) => stats[trait].available)
          .map((trait) => ({
            instanceId: `trait:${trait}`,
            definitionId: `spellcast.${trait}`,
            trait,
            value: stats[trait].value,
          }));
  if (candidates.length === 0) return [];
  const highest = Math.max(...candidates.map((source) => source.value));
  const top = candidates.filter((source) => source.value === highest);
  return candidates.map((source) => ({
    ...source,
    recommended: top.length === 1 && top[0].instanceId === source.instanceId,
  }));
}

/**
 * The source a roll is prepared with: the one asked for, else the only one.
 * With several and none asked for, nothing is picked: the dice interface
 * opens its selector. `invalid` is true when one was asked for and is not offered.
 */
export function pickSpellcastSource(
  sources: readonly SpellcastSourceChoice[],
  asked: { sourceId?: string; trait?: PlayerTraitKey },
): { selected: SpellcastSourceChoice | undefined; invalid: boolean } {
  const selected =
    sources.find((source) => source.instanceId === asked.sourceId) ??
    (asked.trait ? sources.find((source) => source.trait === asked.trait) : undefined) ??
    (sources.length === 1 ? sources[0] : undefined);
  return { selected, invalid: Boolean(asked.sourceId || asked.trait) && !selected };
}
