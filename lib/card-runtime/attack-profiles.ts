import {
  resolveWeaponAttack,
  type PlayerCharacterSheet,
  type PlayerEquipmentItem,
  type PlayerTraitKey,
  type ResolvedWeaponAttack,
} from "@/lib/player-character";
import type { CharacterCardInstance } from "@/lib/card-runtime/contracts";
import {
  definitionFor,
  isCardInstanceActive,
  resolveEffectiveCardFeatures,
  resolveAvailableSpellcastTraits,
} from "@/lib/card-runtime/collection";
import { isDomainActionRestrictedByBeastform } from "@/lib/card-runtime/beastform-profile";
import {
  deriveActiveCardModifiers,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime/evaluation";
const CHOICE_TRAITS = ["agility", "strength", "finesse", "instinct", "presence", "knowledge"] as const;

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
  const hasReach = cards.some(
    (card) =>
      isCardInstanceActive(card) &&
      resolveEffectiveCardFeatures(card).some(
        ({ definition, feature }) =>
          definition.id === "ancestry.giant" && feature.id === "reach",
      ),
  );
  return hasReach && resolved.item.range === "Melee"
    ? { ...resolved, item: { ...resolved.item, range: "Very Close" } }
    : resolved;
}

export interface DerivedCardAttackProfile {
  id: string;
  name: string;
  range: "Melee" | "Very Close" | "Close" | "Far" | "Very Far";
  trait: PlayerTraitKey;
  attackBonus: number;
  damage: string;
  damageType: "Physical" | "Magical";
  sourceDefinitionId: string;
  sourceFeatureId: string;
  availableTraits?: PlayerTraitKey[];
}

export function deriveCardAttackProfiles(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
): DerivedCardAttackProfile[] {
  const stats = resolvePlayerCharacterStatsWithCards(character, cards);
  const hasReach = cards.some(
    (card) =>
      isCardInstanceActive(card) &&
      resolveEffectiveCardFeatures(card).some(
        ({ definition, feature }) =>
          definition.id === "ancestry.giant" && feature.id === "reach",
      ),
  );
  const reach = (range: DerivedCardAttackProfile["range"]) =>
    hasReach && range === "Melee" ? "Very Close" as const : range;
  const profiles: DerivedCardAttackProfile[] = [];
  for (const instance of cards.filter(isCardInstanceActive)) {
    const ownerDefinition = definitionFor(instance);
    if (isDomainActionRestrictedByBeastform(cards, character, ownerDefinition)) continue;
    for (const { definition, feature } of resolveEffectiveCardFeatures(instance)) {
      for (const profile of feature.attackProfiles ?? []) {
        const weapon = profile.damage.kind === "equippedMeleeWeapon"
          ? character.equipment.find((item) =>
              (item.equippedSlot === "primary" || item.equippedSlot === "secondary") &&
              (item.range === "Melee" || item.range === "Very Close") &&
              Boolean(item.damage),
            )
          : undefined;
        if (profile.damage.kind === "equippedMeleeWeapon" && !weapon?.damage) continue;
        const availableTraits = profile.trait === "choice"
          ? [...CHOICE_TRAITS]
          : profile.trait === "spellcast"
          ? resolveAvailableSpellcastTraits(character, cards)
          : [profile.trait];
        for (const trait of availableTraits) {
          if (
            !stats[trait].available ||
            !stats.attackRolls.available ||
            (profile.trait === "spellcast" &&
              !stats.spellcastRolls.available)
          ) {
            continue;
          }
          profiles.push({
            id: `${instance.id}:${feature.id}:${profile.id}${
              profile.trait === "spellcast" || profile.trait === "choice" ? `:${trait}` : ""
            }`,
            name: profile.damage.kind === "equippedMeleeWeapon" && weapon
              ? `${profile.label} ${weapon.name}`
              : profile.label,
            range: reach(profile.range),
            trait,
            availableTraits:
              profile.trait === "spellcast" || profile.trait === "choice" ? availableTraits : undefined,
            attackBonus:
              stats[trait].value +
              stats.attackRolls.value +
              stats.actionRolls.value +
              (profile.trait === "spellcast"
                ? stats.spellcastRolls.value
                : 0),
            damage:
              profile.damage.kind === "fixed"
                ? profile.damage.expression
                : weapon!.damage!,
            damageType: profile.damage.damageType,
            sourceDefinitionId: definition.id,
            sourceFeatureId: feature.id,
          });
        }
      }
    }
  }
  return profiles;
}
