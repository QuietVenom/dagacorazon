import type {
  CardFeatureDefinition,
  CardMechanic,
  CardStateDefinition,
} from "@/lib/card-types/features";
import type {
  CardCondition,
  CardResource,
  DiceExpression,
  NumericExpression,
} from "@/lib/card-types/primitives";
import type { CardDefinition } from "@/lib/card-types/catalog";
import {
  characterTier,
  resolvePlayerCharacterStats,
  type PlayerCharacterSheet,
  type PlayerModifierSourceType,
  type PlayerStatKey,
  type PlayerStatModifier,
  type PlayerTraitKey,
  type ResolvedPlayerStats,
} from "@/lib/player-character";
import {
  CardActionError,
  cardStateKey,
  type CardCompletedRollResult,
  type CardTriggerContext,
  type CharacterCardInstance,
} from "@/lib/card-runtime/contracts";
import {
  assertValidCharacterCardCollection,
  countDomainCardsInLoadout,
  countOwnedDomainCards,
  definitionFor,
  isCardInstanceActive,
  resolveEffectiveCardFeatures,
  resolveAvailableSpellcastTraits,
  hasFoundationCard,
} from "@/lib/card-runtime/collection";
import { deriveBeastformModifiers } from "@/lib/card-runtime/beastform-profile";

export function resolveHighestAvailableSpellcastTraitValue(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  resolvedStats?: ResolvedPlayerStats,
): number {
  const stats = resolvedStats ?? resolvePlayerCharacterStatsWithCards(character, cards);
  const traits = resolveAvailableSpellcastTraits(character, cards);
  if (traits.length === 0) {
    throw new CardActionError(
      hasFoundationCard(cards) ? "no-spellcast-trait" : "missing-character-context",
    );
  }
  if (traits.some((trait) => !stats[trait].available)) {
    throw new CardActionError("missing-character-context");
  }
  return Math.max(...traits.map((trait) => stats[trait].value));
}

function modifierSourceType(
  definition: CardDefinition,
): PlayerModifierSourceType {
  return definition.family === "domain" ? "domain-card" : definition.family;
}

function cardStatModifier(
  instance: CharacterCardInstance,
  definition: CardDefinition,
  feature: CardFeatureDefinition,
  mechanic: Extract<CardMechanic, { kind: "statModifier" }>,
  value: number,
  stat = mechanic.stat,
): PlayerStatModifier {
  return {
    id: `${instance.id}:${feature.id}:${mechanic.id}:${stat}`,
    stat,
    operation: mechanic.operation,
    value,
    active: true,
    priority: 40,
    expires: mechanic.expires,
    source: {
      id: instance.id,
      type: modifierSourceType(definition),
      label: definition.id,
      definitionId: definition.id,
      featureId: feature.id,
      mechanicId: mechanic.id,
    },
  };
}

function cardStatModifiers(
  instance: CharacterCardInstance,
  definition: CardDefinition,
  feature: CardFeatureDefinition,
  mechanic: Extract<CardMechanic, { kind: "statModifier" }>,
  value: number,
): PlayerStatModifier[] {
  const modifiers = [
    cardStatModifier(instance, definition, feature, mechanic, value),
  ];
  if (mechanic.stat === "armorScore") {
    modifiers.push(
      cardStatModifier(
        instance,
        definition,
        feature,
        mechanic,
        value,
        "armorSlots",
      ),
    );
  }
  return modifiers;
}

/**
 * A tracker that declares disadvantage while it is empty gives it to every
 * Duality Roll (the Vampire's Feed tokens): the declaration is the rule.
 */
function emptyTrackerEdges(
  instance: CharacterCardInstance,
  definition: CardDefinition,
  feature: CardFeatureDefinition,
): PlayerStatModifier[] {
  return feature.states.flatMap((state) => {
    if (
      (state.kind !== "tokens" && state.kind !== "counter") ||
      state.whenEmpty !== "rollDisadvantage"
    ) {
      return [];
    }
    const held = instance.states[cardStateKey(feature.id, state.id)];
    if (!held || !("value" in held) || held.value !== 0) return [];
    return [
      {
        id: `${instance.id}:${feature.id}:${state.id}:rollEdge`,
        stat: "rollEdge" as const,
        operation: "add" as const,
        value: -1,
        active: true,
        priority: 40,
        source: {
          id: instance.id,
          type: modifierSourceType(definition),
          label: definition.id,
          definitionId: definition.id,
          featureId: feature.id,
          mechanicId: state.id,
        },
      },
    ];
  });
}

/**
 * True when a value reads a number the cards themselves can change (a trait,
 * the Spellcast trait, Proficiency). Such a modifier is valued after the
 * others, from the stats they give, so resolving it never resolves the stats
 * again.
 */
function expressionReferencesDerivedStat(expression: NumericExpression): boolean {
  if (expression.kind === "sum") {
    return expression.terms.some(expressionReferencesDerivedStat);
  }
  return (
    expression.kind === "reference" &&
    (expression.source === "trait" ||
      expression.source === "spellcastTrait" ||
      expression.source === "proficiency")
  );
}

function availableStatValue(
  stats: ResolvedPlayerStats,
  key: PlayerStatKey,
): number {
  if (!stats[key].available) {
    throw new CardActionError("missing-character-context");
  }
  return stats[key].value;
}

/**
 * Resolves a value that may depend on a Trait the character has not assigned
 * yet. Only that case yields `undefined`; every other failure still throws.
 */
export function resolveWhenCharacterContextAvailable<T>(
  resolve: () => T,
): T | undefined {
  try {
    return resolve();
  } catch (error) {
    if (
      error instanceof CardActionError &&
      (error.code === "missing-character-context" ||
        error.code === "no-spellcast-trait")
    ) {
      return undefined;
    }
    throw error;
  }
}

function evaluateAvailableCardNumericExpression(
  expression: NumericExpression,
  context: EvaluationContext,
): number | undefined {
  return resolveWhenCharacterContextAvailable(() =>
    evaluateCardNumericExpression(expression, context),
  );
}

export function expressionReferencesProficiency(
  expression: NumericExpression,
): boolean {
  if (expression.kind === "sum") {
    return expression.terms.some(expressionReferencesProficiency);
  }
  return (
    expression.kind === "reference" &&
    expression.source === "proficiency"
  );
}


export function deriveActiveCardModifiers(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
): PlayerStatModifier[] {
  assertValidCharacterCardCollection(cards);
  const candidates = cards.filter((instance) => {
    if (isCardInstanceActive(instance)) return true;
    const definition = definitionFor(instance);
    return definition.family === "domain" && definition.loadoutPolicy.vaultPermanent === true;
  });
  const direct: PlayerStatModifier[] = [];
  const derived: Array<{
    instance: CharacterCardInstance;
    definition: CardDefinition;
    feature: CardFeatureDefinition;
    mechanic: Extract<CardMechanic, { kind: "statModifier" }>;
  }> = [];
  for (const instance of candidates) {
    for (const { definition, feature } of resolveEffectiveCardFeatures(instance)) {
      const context: EvaluationContext = {
        character,
        cards,
        source: instance,
        feature,
      };
      if (!conditionMatches(feature.activation, context)) continue;
      if (isCardInstanceActive(instance)) {
        direct.push(...emptyTrackerEdges(instance, definition, feature));
      }
      for (const mechanic of feature.mechanics) {
        if (
          mechanic.kind !== "statModifier" ||
          (!isCardInstanceActive(instance) && mechanic.scope !== "owned") ||
          !conditionMatches(mechanic.condition, context)
        ) {
          continue;
        }
        if (expressionReferencesDerivedStat(mechanic.value)) {
          derived.push({ instance, definition, feature, mechanic });
        } else {
          const value = evaluateAvailableCardNumericExpression(
            mechanic.value,
            context,
          );
          if (value !== undefined) {
            direct.push(
              ...cardStatModifiers(
                instance,
                definition,
                feature,
                mechanic,
                value,
              ),
            );
          }
        }
      }
    }
  }
  const directStats = resolvePlayerCharacterStats(character, direct);
  for (const item of derived) {
    const context: EvaluationContext = {
      character,
      cards,
      source: item.instance,
      feature: item.feature,
      resolvedStats: directStats,
    };
    const value = evaluateAvailableCardNumericExpression(
      item.mechanic.value,
      context,
    );
    if (value !== undefined) {
      direct.push(
        ...cardStatModifiers(
          item.instance,
          item.definition,
          item.feature,
          item.mechanic,
          value,
        ),
      );
    }
  }
  return direct;
}

export function resolvePlayerCharacterStatsWithCards(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
): ResolvedPlayerStats {
  return resolvePlayerCharacterStats(
    character,
    [
      ...deriveActiveCardModifiers(character, cards),
      ...deriveBeastformModifiers(cards, character),
    ],
  );
}

export interface EvaluationContext {
  character: PlayerCharacterSheet;
  cards: readonly CharacterCardInstance[];
  source: CharacterCardInstance;
  feature: CardFeatureDefinition;
  trigger?: CardTriggerContext;
  selections?: Readonly<Record<string, string>>;
  completedRoll?: CardCompletedRollResult;
  inputs?: Readonly<Record<string, number>>;
  resolvedStats?: ResolvedPlayerStats;
}

function trackerValue(context: EvaluationContext, trackerId: string): number {
  const state = context.source.states[cardStateKey(context.feature.id, trackerId)];
  if (!state) return 0;
  if (state.kind === "counter" || state.kind === "tokens") return state.value;
  if (state.kind === "usage") return state.used;
  if (state.kind === "storedResults") return state.values.length;
  if (state.kind === "dicePool") return state.remaining;
  if (state.kind === "stepDie") return state.face;
  if (state.kind === "selectedValue") return state.value;
  return 0;
}

export function resolveCardStateDie(
  state: Extract<CardStateDefinition, { kind: "dicePool" | "stepDie" | "storedResults" }>,
  character: PlayerCharacterSheet,
  cards?: readonly CharacterCardInstance[],
): number {
  return resolveCardDiceSize(state, character, cards);
}

export function resolveCardDiceSize(
  dice: Pick<DiceExpression, "die" | "upgrades" | "cardUpgrades">,
  character: PlayerCharacterSheet,
  cards?: readonly CharacterCardInstance[],
): number {
  const level = resolvePlayerCharacterStats(character).level.value;
  const levelDie = (dice.upgrades ?? [])
    .filter((upgrade) => level >= upgrade.level)
    .sort((left, right) => right.level - left.level)[0]?.die ?? dice.die;
  const cardDie = (dice.cardUpgrades ?? [])
    .filter((upgrade) =>
      (cards ?? []).some(
        (card) => card.definitionId === upgrade.definitionId && isCardInstanceActive(card),
      ),
    )
    .reduce((best, upgrade) => Math.max(best, upgrade.die), 0);
  return Math.max(levelDie, cardDie);
}

export function resolveCardUsageLimit(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  source: CharacterCardInstance,
  feature: CardFeatureDefinition,
  state: Extract<CardStateDefinition, { kind: "usage" }>,
): number {
  const base = evaluateCardNumericExpression(state.limit, {
    character,
    cards,
    source,
    feature,
  });
  let bonus = 0;
  for (const card of cards) {
    if (!isCardInstanceActive(card)) continue;
    for (const { feature: bonusFeature } of resolveEffectiveCardFeatures(card)) {
      for (const mechanic of bonusFeature.mechanics) {
        if (
          mechanic.kind !== "usageLimitBonus" ||
          mechanic.target.definitionId !== source.definitionId ||
          mechanic.target.featureId !== feature.id ||
          mechanic.target.stateId !== state.id
        ) {
          continue;
        }
        if (
          !conditionMatches(mechanic.condition, {
            character,
            cards,
            source: card,
            feature: bonusFeature,
          })
        ) {
          continue;
        }
        bonus += mechanic.amount;
      }
    }
  }
  return base + bonus;
}

export interface CardStateBounds {
  minimum?: number;
  maximum?: number;
  die?: number;
  /** A bound depends on a Trait the character has not assigned yet. */
  unresolved?: true;
}

/**
 * Bounds for display. An unresolvable bound is reported as `unresolved` and
 * never replaced by an invented number.
 */
export function resolveCardStateBounds(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  source: CharacterCardInstance,
  feature: CardFeatureDefinition,
  state: CardStateDefinition,
): CardStateBounds {
  return (
    resolveWhenCharacterContextAvailable(() =>
      resolveAvailableCardStateBounds(character, cards, source, feature, state),
    ) ?? {
      minimum: state.kind === "stepDie" ? 1 : 0,
      unresolved: true,
    }
  );
}

function resolveAvailableCardStateBounds(
  character: PlayerCharacterSheet,
  cards: readonly CharacterCardInstance[],
  source: CharacterCardInstance,
  feature: CardFeatureDefinition,
  state: CardStateDefinition,
): CardStateBounds {
  const context = { character, cards, source, feature };
  if (state.kind === "counter" || state.kind === "tokens") {
    return {
      minimum: state.minimum ?? 0,
      maximum: state.maximum ? evaluateCardNumericExpression(state.maximum, context) : undefined,
    };
  }
  if (state.kind === "dicePool") {
    return { minimum: 0, maximum: state.capacity ? evaluateCardNumericExpression(state.capacity, context) : undefined, die: resolveCardStateDie(state, character, cards) };
  }
  if (state.kind === "stepDie") return { minimum: 1, maximum: resolveCardStateDie(state, character, cards), die: resolveCardStateDie(state, character, cards) };
  if (state.kind === "storedResults") return { minimum: 0, maximum: evaluateCardNumericExpression(state.capacity, context), die: state.die };
  if (state.kind === "selectedValue") return { minimum: state.minimum, maximum: state.maximum };
  if (state.kind === "usage") return { minimum: 0, maximum: resolveCardUsageLimit(character, cards, source, feature, state) };
  return {};
}

export function evaluateCardNumericExpression(
  expression: NumericExpression,
  context: EvaluationContext,
): number {
  const stats = context.resolvedStats ?? resolvePlayerCharacterStats(context.character);
  if (expression.kind === "constant") return expression.value;
  if (expression.kind === "sum") {
    return expression.terms.reduce(
      (total, term) => total + evaluateCardNumericExpression(term, context),
      0,
    );
  }
  if (expression.kind === "table") {
    return expression.values[String(characterTier(stats.level.value)) as "1" | "2" | "3" | "4"];
  }

  let value: number;
  switch (expression.source) {
    case "level":
      value = availableStatValue(stats, "level");
      break;
    case "proficiency":
      // The Proficiency the Sheet shows: cards and a Beastform can raise it.
      value = availableStatValue(
        context.resolvedStats ??
          resolvePlayerCharacterStatsWithCards(context.character, context.cards),
        "proficiency",
      );
      break;
    case "spellcastTrait": {
      value = resolveHighestAvailableSpellcastTraitValue(
        context.character,
        context.cards,
        context.resolvedStats,
      );
      break;
    }
    case "trait":
      value = availableStatValue(
        context.resolvedStats ??
          resolvePlayerCharacterStatsWithCards(
            context.character,
            context.cards,
          ),
        expression.trait as PlayerTraitKey,
      );
      break;
    case "tracker":
      value = trackerValue(context, expression.trackerId ?? "");
      break;
    case "loadoutDomainCount":
      value = countDomainCardsInLoadout(context.cards, expression.domain);
      break;
    case "ownedDomainCount":
      value = countOwnedDomainCards(context.cards, expression.domain);
      break;
    case "selectedCardLevel": {
      const instanceId = expression.selectionId
        ? context.selections?.[expression.selectionId]
        : undefined;
      const selected = context.cards.find((card) => card.id === instanceId);
      const selectedDefinition = selected ? definitionFor(selected) : undefined;
      if (!selectedDefinition || selectedDefinition.family !== "domain") {
        throw new CardActionError("invalid-selection");
      }
      value = selectedDefinition.level;
      break;
    }
    case "trigger": {
      const trigger = context.trigger;
      if (!trigger || !expression.field) {
        throw new CardActionError("invalid-trigger-context");
      }
      if (expression.field === "fearDie" && trigger.kind === "attack") {
        if (trigger.fearDie === undefined) {
          throw new CardActionError("invalid-trigger-context");
        }
        value = trigger.fearDie;
      } else if (
        expression.field === "amount" &&
        (trigger.kind === "damage" ||
          trigger.kind === "fearGain" ||
          trigger.kind === "resourceChange") &&
        "amount" in trigger
      ) {
        value = trigger.amount;
      } else if (
        expression.field === "traitValue" &&
        trigger.kind === "traitRoll"
      ) {
        value = availableStatValue(
          context.resolvedStats ??
            resolvePlayerCharacterStatsWithCards(
              context.character,
              context.cards,
            ),
          trigger.trait,
        );
      } else {
        throw new CardActionError("invalid-trigger-context");
      }
      break;
    }
    case "completedRoll": {
      if (expression.field !== "completedRollTotal" || !context.completedRoll) {
        throw new CardActionError("invalid-roll-context");
      }
      value = context.completedRoll.total;
      break;
    }
    case "actionInput": {
      const input = expression.inputId ? context.inputs?.[expression.inputId] : undefined;
      if (input === undefined || !Number.isFinite(input)) throw new CardActionError("invalid-action-input");
      value = input;
      break;
    }
    case "resource": {
      if (!expression.resource || !expression.resourceValue) {
        throw new CardActionError("invalid-action-input");
      }
      const resolved = context.resolvedStats ?? resolvePlayerCharacterStatsWithCards(
        context.character,
        context.cards,
      );
      const maximum =
        expression.resource === "hope"
          ? availableStatValue(resolved, "maxHope")
          : expression.resource === "stress"
            ? availableStatValue(resolved, "maxStress")
            : expression.resource === "hp"
              ? availableStatValue(resolved, "maxHp")
              : availableStatValue(resolved, "armorSlots");
      const current = context.character.marked[expression.resource];
      value = expression.resourceValue === "current"
        ? current
        : Math.max(0, maximum - current);
      break;
    }
  }
  value = value * (expression.multiplier ?? 1) + (expression.offset ?? 0);
  if (expression.round === "ceil") value = Math.ceil(value);
  if (expression.round === "floor") value = Math.floor(value);
  if (expression.min !== undefined) value = Math.max(expression.min, value);
  if (expression.max !== undefined) value = Math.min(expression.max, value);
  return value;
}

function resolvedResourceMaximum(
  resource: CardResource,
  stats: ResolvedPlayerStats,
): number {
  if (resource === "hope") return stats.maxHope.value;
  if (resource === "stress") return stats.maxStress.value;
  if (resource === "hp") return stats.maxHp.value;
  return stats.armorSlots.value;
}

const TRIGGER_DESCRIBING_CONDITIONS = new Set<CardCondition["kind"]>([
  "triggerTrait",
  "dualityOutcome",
  "rollOutcome",
  "triggerDamageType",
  "triggerRange",
  "dualityDieMatchesState",
  "completedRollTotal",
  "damageMarks",
]);

/** A condition on an event outside the Sheet: it describes, it never gates. */
export function isTriggerDescribingCondition(condition: CardCondition): boolean {
  return TRIGGER_DESCRIBING_CONDITIONS.has(condition.kind);
}

/** The first condition on Sheet-owned state that is not met, for the reason shown to the player. */
export function firstUnmetCondition(
  condition: CardCondition | undefined,
  context: EvaluationContext,
): CardCondition | undefined {
  if (!condition || conditionMatches(condition, context)) return undefined;
  if (condition.kind === "all") {
    for (const item of condition.conditions) {
      const unmet = firstUnmetCondition(item, context);
      if (unmet) return unmet;
    }
  }
  return condition;
}

export function conditionMatches(
  condition: CardCondition | undefined,
  context: EvaluationContext,
): boolean {
  if (!condition) return true;
  if (condition.kind === "active") return isCardInstanceActive(context.source);
  if (condition.kind === "equipped") return isCardInstanceActive(context.source);
  if (condition.kind === "armorEquipped") {
    return context.character.equipment.some(
      (item) => item.equippedSlot === "armor",
    );
  }
  if (condition.kind === "armorUnequipped") {
    return !context.character.equipment.some(
      (item) => item.equippedSlot === "armor",
    );
  }
  if (condition.kind === "resourceAtCapacity") {
    const resolved = context.resolvedStats ??
      resolvePlayerCharacterStatsWithCards(context.character, context.cards);
    return (
      context.character.marked[condition.resource] >=
      resolvedResourceMaximum(condition.resource, resolved)
    );
  }
  if (condition.kind === "loadoutDomainCount") {
    return (
      countDomainCardsInLoadout(context.cards, condition.domain) >=
      condition.value
    );
  }
  if (condition.kind === "cardModeChosen" || condition.kind === "cardMode") {
    return context.cards.some((instance) => {
      if (
        instance.definitionId !== condition.definitionId ||
        !isCardInstanceActive(instance)
      ) {
        return false;
      }
      const state =
        instance.states[cardStateKey(condition.featureId, condition.stateId)];
      if (state?.kind !== "mode") return false;
      return condition.kind === "cardMode"
        ? state.value === condition.value
        : state.value !== condition.unset;
    });
  }
  // Conditions on a roll, an attack, or damage describe when the rule applies.
  // The Sheet cannot know them, so they never gate an action: invoking the
  // action is the player's confirmation.
  if (isTriggerDescribingCondition(condition)) return true;
  if (condition.kind === "characterCondition") {
    return context.character.conditions?.includes(condition.condition) ?? false;
  }
  if (condition.kind === "characterResource") {
    const current = context.character.marked[condition.resource];
    if (condition.operator === "eq") return current === condition.value;
    if (condition.operator === "gte") return current >= condition.value;
    return current <= condition.value;
  }
  if (condition.kind === "all") {
    return condition.conditions.every((item) => conditionMatches(item, context));
  }
  if (
    condition.kind !== "selectionIncludes" &&
    condition.kind !== "toggle" &&
    condition.kind !== "mode"
  ) {
    return true;
  }
  const state = context.source.states[cardStateKey(context.feature.id, condition.stateId)];
  if (condition.kind === "selectionIncludes") {
    return state?.kind === "multiSelect" && state.values.includes(condition.optionId);
  }
  if (condition.kind === "toggle") {
    return state?.kind === "toggle" && state.value === condition.value;
  }
  return state?.kind === "mode" && state.value === condition.value;
}
