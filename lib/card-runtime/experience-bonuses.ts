import {
  cardStateKey,
  type CharacterCardInstance,
} from "@/lib/card-runtime/contracts";
import {
  definitionFor,
  isCardInstanceActive,
  resolveEffectiveCardFeatures,
} from "@/lib/card-runtime/collection";

export interface CardExperienceBonus {
  experienceId: string;
  bonus: number;
  sourceDefinitionId: string;
  sourceFeatureId: string;
}

/**
 * Permanent Experience bonuses the character's cards grant, one entry per
 * chosen Experience. A card counts while it is active or while ownership
 * itself keeps it in the Vault permanently, as with stat modifiers. The bonus
 * comes from the tier that matches the number of chosen Experiences; an
 * incomplete or empty choice grants nothing. The caller drops entries whose
 * Experience the character no longer has.
 */
export function deriveCardExperienceBonuses(
  cards: readonly CharacterCardInstance[],
): CardExperienceBonus[] {
  const bonuses: CardExperienceBonus[] = [];
  for (const instance of cards) {
    const owner = definitionFor(instance);
    const counts =
      isCardInstanceActive(instance) ||
      (owner.family === "domain" && owner.loadoutPolicy.vaultPermanent === true);
    if (!counts) continue;
    for (const { definition, feature } of resolveEffectiveCardFeatures(instance)) {
      for (const state of feature.states) {
        if (state.kind !== "experienceBonus") continue;
        const value = instance.states[cardStateKey(feature.id, state.id)];
        if (value?.kind !== "experienceBonus") continue;
        const tier = state.tiers.find(
          (candidate) => candidate.count === value.experienceIds.length,
        );
        if (!tier) continue;
        for (const experienceId of value.experienceIds) {
          bonuses.push({
            experienceId,
            bonus: tier.bonus,
            sourceDefinitionId: definition.id,
            sourceFeatureId: feature.id,
          });
        }
      }
    }
  }
  return bonuses;
}
