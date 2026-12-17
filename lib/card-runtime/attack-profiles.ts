import {
  resolveWeaponAttack,
  type PlayerCharacterSheet,
  type PlayerEquipmentItem,
  type ResolvedWeaponAttack,
} from "@/lib/player-character";
import type { CharacterCardInstance } from "@/lib/card-runtime/contracts";
import { resolveAttackRange } from "@/lib/card-runtime/passive-effects";
import { deriveActiveCardModifiers } from "@/lib/card-runtime/evaluation";


export function resolveWeaponAttackWithCards(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  weapon: PlayerEquipmentItem,
  options: { spellcast?: boolean } = {},
): ResolvedWeaponAttack {
  const resolved = resolveWeaponAttack(character, weapon, {
    ...options,
    modifiers: deriveActiveCardModifiers(character, cards),
  });
  const range = resolveAttackRange(character, cards, resolved.item.range);
  return range === resolved.item.range
    ? resolved
    : { ...resolved, item: { ...resolved.item, range } };
}
