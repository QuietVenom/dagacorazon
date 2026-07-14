import type {
  CardFeatureDefinition,
  CardMechanic,
} from "@/lib/card-types/features";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import type {
  ActiveCardDamageImmunity,
  ActiveCardDamageProficiencyModifier,
  CharacterCardInstance,
} from "@/lib/card-runtime/contracts";
import {
  assertValidCharacterCardCollection,
  getActiveCardInstances,
  isCardInstanceActive,
  resolveEffectiveCardFeatures,
} from "@/lib/card-runtime/collection";
import {
  conditionMatches,
  evaluateCardNumericExpression,
  expressionReferencesProficiency,
  type EvaluationContext,
} from "@/lib/card-runtime/evaluation";

export function deriveActiveCardDamageImmunities(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
): ActiveCardDamageImmunity[] {
  // TODO(character-sheet-typed-damage-immunity): consult these declarations
  // when the advanced Character Sheet owns an authoritative typed-damage command.
  assertValidCharacterCardCollection(cards);
  const declarations: ActiveCardDamageImmunity[] = [];
  for (const instance of cards) {
    if (!isCardInstanceActive(instance)) continue;
    for (const { definition, feature } of resolveEffectiveCardFeatures(instance)) {
      const context: EvaluationContext = { character, cards, source: instance, feature };
      if (!conditionMatches(feature.activation, context)) continue;
      for (const mechanic of feature.mechanics) {
        if (
          mechanic.kind !== "damageImmunity" ||
          !conditionMatches(mechanic.condition, context)
        ) {
          continue;
        }
        declarations.push({
          damageType: mechanic.damageType,
          source: {
            instanceId: instance.id,
            definitionId: definition.id,
            featureId: feature.id,
            mechanicId: mechanic.id,
          },
        });
      }
    }
  }
  return declarations;
}

export function deriveActiveCardDamageProficiencyModifiers(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
): ActiveCardDamageProficiencyModifier[] {
  assertValidCharacterCardCollection(cards);
  const declarations: ActiveCardDamageProficiencyModifier[] = [];
  for (const source of getActiveCardInstances(cards)) {
    for (const { definition, feature } of resolveEffectiveCardFeatures(source)) {
      const context: EvaluationContext = { character, cards, source, feature };
      if (!conditionMatches(feature.activation, context)) continue;
      for (const mechanic of feature.mechanics) {
        if (
          mechanic.kind !== "damageProficiencyModifier" ||
          !conditionMatches(mechanic.condition, context)
        ) {
          continue;
        }
        declarations.push({
          value: evaluateCardNumericExpression(mechanic.value, context),
          source: {
            instanceId: source.id,
            definitionId: definition.id,
            featureId: feature.id,
            mechanicId: mechanic.id,
          },
        });
      }
    }
  }
  return declarations;
}

export function resolveCardRollDiceCount(input: {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  source: CharacterCardInstance;
  feature: CardFeatureDefinition;
  mechanic: Extract<CardMechanic, { kind: "roll" }>;
  inputs?: Readonly<Record<string, number>>;
}): number {
  if (!input.mechanic.dice) {
    return input.mechanic.stateDieId ? 1 : 2;
  }
  const context: EvaluationContext = {
    character: input.character,
    cards: input.cards,
    source: input.source,
    feature: input.feature,
    inputs: input.inputs,
  };
  const base = Math.max(
    0,
    Math.floor(
      evaluateCardNumericExpression(input.mechanic.dice.count, context),
    ),
  );
  if (
    input.mechanic.rollType !== "damage" ||
    !expressionReferencesProficiency(input.mechanic.dice.count)
  ) {
    return base;
  }
  return base + deriveActiveCardDamageProficiencyModifiers(
    input.character,
    input.cards,
  ).reduce((total, declaration) => total + declaration.value, 0);
}
