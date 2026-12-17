export { characterTier } from "@/lib/player-character";
export {
  CARD_ACTION_ERROR_CODES,
  MAX_DOMAIN_LOADOUT_SIZE,
  CardActionError,
  cardStateKey,
} from "@/lib/card-runtime/contracts";
export type {
  ActiveCardDamageImmunity,
  ActiveCardDamageProficiencyModifier,
  AppliedCardRollModifier,
  AppliedCardTriggerMutation,
  CardActionErrorCode,
  CardActionResult,
  CardCompletedRollResult,
  CardExternalInstruction,
  CardManualRollChange,
  CardPassiveMechanicSource,
  CardRollContext,
  CardRollRequest,
  CardSpellcastSource,
  CardRuntimeSource,
  CardTriggerContext,
  CharacterCardInstance,
  CharacterCardLocation,
  CharacterCardStateValue,
  MixedAncestryComposition,
  MixedAncestryFeatureSource,
  ExecuteCardActionInput,
  ExecuteCardActionResult,
} from "@/lib/card-runtime/contracts";
export {
  assertValidCharacterCardCollection,
  canEnterVault,
  countDomainCardsInLoadout,
  countDomainCardsTowardLoadoutLimit,
  countOwnedDomainCards,
  createCharacterCardInstance,
  createMixedAncestryCardInstance,
  effectiveDefinitionIds,
  getActiveCardInstances,
  isCardInstanceActive,
  initialStateValue,
  isMixedAncestryInstance,
  isCardPresentedAsOwnedFeature,
  reconcileCharacterCardInstanceState,
  resolveEffectiveCardFeatures,
  resolveOriginalCardFeatures,
  resolveStatefulCardFeatures,
  resolveAvailableSpellcastTraits,
} from "@/lib/card-runtime/collection";
export type {
  EffectiveCardFeature,
} from "@/lib/card-runtime/collection";
export {
  acquireDomainCard,
  recallDomainCard,
  rearrangeDomainCardsForRest,
  swapDomainCards,
} from "@/lib/card-runtime/placement";
export {
  deriveActiveCardModifiers,
  evaluateCardNumericExpression,
  resolveCardDiceSize,
  resolveCardStateBounds,
  resolveWhenCharacterContextAvailable,
  resolveCardStateDie,
  resolveCardUsageLimit,
  resolveHighestAvailableSpellcastTraitValue,
  resolvePlayerCharacterStatsWithCards,
} from "@/lib/card-runtime/evaluation";
export type {
  EvaluationContext,
} from "@/lib/card-runtime/evaluation";
export {
  deriveCardExperienceBonuses,
  type CardExperienceBonus,
} from "@/lib/card-runtime/experience-bonuses";
export {
  deriveCardAttackProfiles,
  resolveWeaponAttackWithCards,
} from "@/lib/card-runtime/attack-profiles";
export type {
  DerivedCardAttackProfile,
} from "@/lib/card-runtime/attack-profiles";
export {
  deriveActiveCardDamageImmunities,
  deriveRecallCostReductions,
  resolveAttackRange,
  deriveActiveCardDamageProficiencyModifiers,
  deriveCardWeaponDamageBonuses,
  resolveCardRollDiceCount,
} from "@/lib/card-runtime/passive-effects";
export {
  cardUseSpent,
  mutateCardState,
} from "@/lib/card-runtime/state";
export type {
  CardStateOperation,
} from "@/lib/card-runtime/state";
export {
  deriveBeastformModifiers,
  getActiveBeastform,
  getBeastformState,
  isBeastformSourceCard,
  isDomainActionRestrictedByBeastform,
  leaveBeastform,
} from "@/lib/card-runtime/beastform-profile";
export {
  applyBeastformCharacterEvent,
  enterBeastform,
  executeBeastformFeatureAction,
  removeBeastformFavorite,
  restoreBeastformActionUse,
  saveBeastformFavorite,
} from "@/lib/card-runtime/beastforms";
export type {
  EnterBeastformInput,
} from "@/lib/card-runtime/beastforms";
export {
  isCardResourceOperationRestricted,
} from "@/lib/card-runtime/resources";
export {
  executeCardAction,
  getCardActionAvailability,
  isCardActionConditionMet,
} from "@/lib/card-runtime/actions";
export {
  applyCardLifecycleEvent,
  applyCardLifecycleEventWithCharacter,
  completeLongRest,
  completeShortRest,
} from "@/lib/card-runtime/lifecycle";
export { resolveCardRollModifier } from "@/lib/card-runtime/action-steps";
