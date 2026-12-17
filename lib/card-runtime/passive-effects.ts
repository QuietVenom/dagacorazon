import type {
  AttackRange,
  CardFeatureDefinition,
  CardMechanic,
} from "@/lib/card-types/features";
import type {
  PlayerCharacterSheet,
  PlayerEquipmentItem,
  ResolvedPlayerStats,
} from "@/lib/player-character";
import { rangeIsWithin } from "@/lib/equipment-effects";
import {
  cardStateKey,
  type ActiveCardDamageImmunity,
  type ActiveCardDamageProficiencyModifier,
  type CardPassiveMechanicSource,
  type CharacterCardInstance,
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
  resolveCardUsageLimit,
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

export interface CardWeaponDamageBonus {
  value: number;
  source: CardPassiveMechanicSource;
}

/**
 * What active cards add to the damage of one equipped weapon (Body Basher,
 * Cruel Precision): the highest of the declared traits, for a weapon in the
 * declared scope whose own range is within the declared one. Nothing when
 * the value is 0 or less.
 */
export function deriveCardWeaponDamageBonuses(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  weapon: Pick<PlayerEquipmentItem, "equippedSlot">,
  range: string | undefined,
  stats: ResolvedPlayerStats,
): CardWeaponDamageBonus[] {
  const slot = weapon.equippedSlot;
  if (slot !== "primary" && slot !== "secondary") return [];
  const bonuses: CardWeaponDamageBonus[] = [];
  for (const instance of getActiveCardInstances(cards)) {
    for (const { definition, feature } of resolveEffectiveCardFeatures(instance)) {
      const context: EvaluationContext = { character, cards, source: instance, feature };
      if (!conditionMatches(feature.activation, context)) continue;
      for (const mechanic of feature.mechanics) {
        if (
          mechanic.kind !== "weaponDamageBonus" ||
          !conditionMatches(mechanic.condition, context) ||
          (mechanic.scope === "primaryWeapon" && slot !== "primary") ||
          (mechanic.scope === "secondaryWeapon" && slot !== "secondary") ||
          (mechanic.withinRange && !rangeIsWithin(range, mechanic.withinRange))
        ) {
          continue;
        }
        const values = mechanic.highestTrait
          .filter((trait) => stats[trait].available)
          .map((trait) => stats[trait].value);
        const value = values.length > 0 ? Math.max(...values) : 0;
        if (value <= 0) continue;
        bonuses.push({
          value,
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
  return bonuses;
}

/**
 * The range an attack reaches once every active "attackRange" declaration is
 * applied (Giant's Reach: Melee reaches Very Close).
 */
export function resolveAttackRange<Range extends string | undefined>(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  range: Range,
): Range | AttackRange {
  let reached: Range | AttackRange = range;
  for (const instance of cards) {
    if (!isCardInstanceActive(instance)) continue;
    for (const { feature } of resolveEffectiveCardFeatures(instance)) {
      const context: EvaluationContext = { character, cards, source: instance, feature };
      if (!conditionMatches(feature.activation, context)) continue;
      for (const mechanic of feature.mechanics) {
        if (
          mechanic.kind === "attackRange" &&
          mechanic.from === range &&
          conditionMatches(mechanic.condition, context)
        ) {
          reached = mechanic.to;
        }
      }
    }
  }
  return reached;
}

export interface RecallCostReduction {
  instanceId: string;
  definitionId: string;
  featureId: string;
  stateKey: string;
  amount: number;
  /** Uses left of the feature that gives it. */
  remaining: number;
}

/**
 * The declared ways to recall a Domain Card for less Stress, each with the
 * uses its feature has left (Perfect Recall).
 */
export function deriveRecallCostReductions(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
): RecallCostReduction[] {
  const reductions: RecallCostReduction[] = [];
  for (const instance of cards) {
    if (!isCardInstanceActive(instance)) continue;
    for (const { definition, feature } of resolveEffectiveCardFeatures(instance)) {
      const context: EvaluationContext = { character, cards, source: instance, feature };
      if (!conditionMatches(feature.activation, context)) continue;
      for (const mechanic of feature.mechanics) {
        if (
          mechanic.kind !== "recallCostReduction" ||
          !conditionMatches(mechanic.condition, context)
        ) {
          continue;
        }
        const stateKey = cardStateKey(feature.id, mechanic.usageStateId);
        const use = instance.states[stateKey];
        const state = feature.states.find((item) => item.id === mechanic.usageStateId);
        if (use?.kind !== "usage" || state?.kind !== "usage") continue;
        reductions.push({
          instanceId: instance.id,
          definitionId: definition.id,
          featureId: feature.id,
          stateKey,
          amount: mechanic.amount,
          remaining: Math.max(
            0,
            resolveCardUsageLimit(character, cards, instance, feature, state) - use.used,
          ),
        });
      }
    }
  }
  return reductions;
}

