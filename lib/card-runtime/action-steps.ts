import type {
  CardActionDefinition,
  CardFeatureDefinition,
  CardStateDefinition,
} from "@/lib/card-types/features";
import type { CardDefinition } from "@/lib/card-types/catalog";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import {
  CardActionError,
  type AppliedCardRollModifier,
  type AppliedCardTriggerMutation,
  type CardCompletedRollResult,
  type CardExternalInstruction,
  type CardManualRollChange,
  type CardPassiveMechanicSource,
  type CardRollRequest,
  type CardSpellcastSource,
  type CardTriggerContext,
  type CharacterCardInstance,
  type ExecuteCardActionInput,
} from "@/lib/card-runtime/contracts";
import {
  definitionFor,
  resolveAvailableSpellcastTraits,
  hasFoundationCard,
} from "@/lib/card-runtime/collection";
import {
  firstUnmetCondition,
  evaluateCardNumericExpression,
  expressionReferencesProficiency,
  resolveCardDiceSize,
  resolveCardStateDie,
  resolvePlayerCharacterStatsWithCards,
  type EvaluationContext,
} from "@/lib/card-runtime/evaluation";
import {
  deriveActiveCardDamageProficiencyModifiers,
  resolveCardRollDiceCount,
} from "@/lib/card-runtime/passive-effects";
import {
  runtimeSource,
  selectedCard,
} from "@/lib/card-runtime/action-context";
import { applyCharacterResource } from "@/lib/card-runtime/resources";
import { mutateCardState } from "@/lib/card-runtime/state";
import {
  swapDomainCards,
  updateDomainLocations,
} from "@/lib/card-runtime/placement";

export interface CardActionDraft {
  character: PlayerCharacterSheet;
  cards: CharacterCardInstance[];
  rollModifiers: AppliedCardRollModifier[];
  triggerMutations: AppliedCardTriggerMutation[];
  rollRequests: CardRollRequest[];
  transformedRolls: CardCompletedRollResult[];
  externalInstructions: CardExternalInstruction[];
  manualRollChanges: CardManualRollChange[];
}

export function executeActionSteps(input: {
  command: ExecuteCardActionInput;
  definition: CardDefinition;
  feature: CardFeatureDefinition;
  action: CardActionDefinition;
  source: CharacterCardInstance;
  trigger: CardTriggerContext | undefined;
  context: EvaluationContext;
  steps: CardActionDefinition["steps"];
  draft: CardActionDraft;
}): CardActionDraft {
  const {
    command,
    definition,
    feature,
    action,
    source,
    trigger,
    context,
    steps,
  } = input;
  let { character, cards } = input.draft;
  const {
    rollModifiers,
    triggerMutations,
    rollRequests,
    transformedRolls,
    externalInstructions,
    manualRollChanges,
  } = input.draft;
  const manual = (
    mechanicId: string,
    change: CardManualRollChange["change"],
    rollType?: CardManualRollChange["rollType"],
    value?: number,
  ) =>
    manualRollChanges.push({
      id: `${source.id}:${feature.id}:${action.id}:${mechanicId}`,
      change,
      rollType,
      value,
      source: runtimeSource(source, definition, feature, action, mechanicId),
    });

  for (const step of steps) {
    const mechanic = feature.mechanics.find(
      (item) => item.id === step.mechanicId,
    );
    if (!mechanic) throw new CardActionError("condition-not-met");
    const unmet = firstUnmetCondition(mechanic.condition, context);
    if (unmet) throw new CardActionError("condition-not-met", unmet);
    const amount =
      mechanic.kind === "statModifier" || mechanic.kind === "rollModifier"
        ? evaluateCardNumericExpression(mechanic.value, context)
        : (mechanic.kind === "resource" ||
              mechanic.kind === "external" ||
              mechanic.kind === "state" ||
              (mechanic.kind === "triggerMutation" &&
                mechanic.operation === "replaceResource")) &&
            mechanic.amount
          ? evaluateCardNumericExpression(mechanic.amount, context)
          : 0;

    if (mechanic.kind === "resource") {
      character = applyCharacterResource(
        character,
        cards,
        mechanic.resource,
        mechanic.operation,
        amount,
      );
    } else if (mechanic.kind === "rollModifier") {
      const rollId =
        mechanic.appliesTo === "triggeringRoll" && trigger?.kind === "roll"
          ? trigger.id
          : mechanic.appliesTo === "triggeringRoll" && trigger?.kind === "traitRoll"
            ? trigger.id
            : mechanic.appliesTo === "triggeringRoll" && trigger?.kind === "damage"
              ? trigger.id
            : mechanic.appliesTo === "relatedDamageRoll" && trigger?.kind === "attack"
              ? trigger.damageRollId
              : undefined;
      const featureKey = `${definition.id}#${feature.id}`;
      const linked =
        rollId !== undefined &&
        !(
          command.completedRoll?.id === rollId &&
          command.completedRoll.appliedFeatureIds?.includes(featureKey)
        );
      if (!linked) {
        // No roll made in the app can take the bonus: the player adds it.
        manual(mechanic.id, "modifier", mechanic.rollType, amount);
      } else {
        rollModifiers.push({
          rollId,
          rollType: mechanic.rollType,
          operation: mechanic.operation,
          value: amount,
          source: {
            instanceId: source.id,
            definitionId: definition.id,
            featureId: feature.id,
            actionId: action.id,
            mechanicId: mechanic.id,
          },
        });
        if (command.completedRoll?.id === rollId) {
          transformedRolls.push({
            ...command.completedRoll,
            id: `${command.completedRoll.id}:${source.id}:${feature.id}`,
            modifier: command.completedRoll.modifier + amount,
            total: mechanic.rollType === "damage"
              ? Math.max(0, command.completedRoll.total + amount)
              : command.completedRoll.total + amount,
            previousResultId: command.completedRoll.id,
            source: runtimeSource(source, definition, feature, action, mechanic.id),
            appliedFeatureIds: [...(command.completedRoll.appliedFeatureIds ?? []), featureKey],
          });
        }
      }
    } else if (mechanic.kind === "roll") {
      const proficiencySources =
        mechanic.rollType === "damage" &&
        mechanic.dice &&
        expressionReferencesProficiency(mechanic.dice.count)
          ? deriveActiveCardDamageProficiencyModifiers(character, cards)
          : [];
      const count = resolveCardRollDiceCount({
        character,
        cards,
        source,
        feature,
        mechanic,
        inputs: command.inputs,
      });
      if (count < 1) throw new CardActionError("invalid-action-input");
      const dieState = mechanic.stateDieId
        ? feature.states.find(
            (state): state is Extract<CardStateDefinition, { kind: "dicePool" | "stepDie" }> =>
              state.id === mechanic.stateDieId &&
              (state.kind === "dicePool" || state.kind === "stepDie"),
          )
        : undefined;
      if (mechanic.stateDieId && !dieState) {
        throw new CardActionError("invalid-state");
      }
      const sides = dieState
        ? resolveCardStateDie(dieState, character, cards)
        : mechanic.dice
          ? resolveCardDiceSize(mechanic.dice, character, cards)
          : 12;
      let modifier = mechanic.dice?.modifier
        ? evaluateCardNumericExpression(mechanic.dice.modifier, context)
        : 0;
      if (mechanic.modifier) {
        modifier += evaluateCardNumericExpression(mechanic.modifier, context);
      }
      // A declared bonus to every action and reaction roll, added once.
      const actionRollSources: CardPassiveMechanicSource[] = [];
      if (
        mechanic.rollType === "trait" ||
        mechanic.rollType === "reaction" ||
        mechanic.rollType === "spellcast" ||
        mechanic.rollType === "attack"
      ) {
        const actionRolls = resolvePlayerCharacterStatsWithCards(character, cards).actionRolls;
        if (actionRolls.available) {
          modifier += actionRolls.value;
          for (const applied of actionRolls.applied) {
            const { definitionId, featureId, mechanicId } = applied.source;
            if (definitionId && featureId && mechanicId) {
              actionRollSources.push({ instanceId: applied.source.id, definitionId, featureId, mechanicId });
            }
          }
        }
      }
      if (mechanic.rollType === "damage") {
        const stats = resolvePlayerCharacterStatsWithCards(character, cards);
        modifier += stats.damageRolls.value;
        if (mechanic.damageType === "physical") {
          modifier += stats.physicalDamageRolls.value;
        }
      }
      let resolvedTrait = mechanic.trait;
      let spellcastSources: CardSpellcastSource[] | undefined;
      let selectedSpellcastSource: CardSpellcastSource | undefined;
      if (mechanic.trait === "spellcast") {
        const available = resolveAvailableSpellcastTraits(character, cards);
        if (available.length === 0) {
          // Nothing the player can complete: no Foundation names a Spellcast
          // trait (a Spell held by a class that has none).
          throw new CardActionError(
            hasFoundationCard(cards) ? "no-spellcast-trait" : "missing-character-context",
          );
        }
        const resolvedStats = resolvePlayerCharacterStatsWithCards(character, cards);
        if (!resolvedStats.spellcastRolls.available) {
          throw new CardActionError("missing-character-context");
        }
        const projectedSources = character.spellcastSources?.filter(
          (source) =>
            source.value !== null &&
            available.includes(source.trait) &&
            resolvedStats[source.trait].available,
        );
        const sourceCandidates =
          projectedSources && projectedSources.length > 0
            ? projectedSources.map((source) => ({
                instanceId: source.instanceId,
                definitionId: source.definitionId,
                label: source.label,
                trait: source.trait,
                value: resolvedStats[source.trait].value,
              }))
            : available
                .filter((trait) => resolvedStats[trait].available)
                .map((trait) => ({
                  instanceId: `trait:${trait}`,
                  definitionId: `spellcast.${trait}`,
                  trait,
                  value: resolvedStats[trait].value,
                }));
        if (sourceCandidates.length === 0) {
          throw new CardActionError("missing-character-context");
        }
        const highest = Math.max(...sourceCandidates.map((source) => source.value));
        const highestSources = sourceCandidates.filter(
          (source) => source.value === highest,
        );
        spellcastSources = sourceCandidates.map((source) => ({
          ...source,
          recommended:
            highestSources.length === 1 &&
            highestSources[0].instanceId === source.instanceId,
        }));
        selectedSpellcastSource =
          spellcastSources.find(
            (source) => source.instanceId === command.spellcastSourceId,
          ) ??
          (command.spellcastTrait
            ? spellcastSources.find(
                (source) => source.trait === command.spellcastTrait,
              )
            : undefined) ??
          (spellcastSources.length === 1 ? spellcastSources[0] : undefined);
        if (
          (command.spellcastSourceId || command.spellcastTrait) &&
          !selectedSpellcastSource
        ) {
          throw new CardActionError("invalid-selection");
        }
        resolvedTrait = selectedSpellcastSource?.trait ?? "spellcast";
        modifier +=
          resolvedStats.spellcastRolls.value +
          (selectedSpellcastSource?.value ?? 0);
      }
      rollRequests.push({
        id: `${source.id}:${feature.id}:${action.id}:${mechanic.id}`,
        characterId: character.id,
        rollType: mechanic.rollType,
        trait: resolvedTrait,
        difficulty: mechanic.difficulty,
        dice: Array.from({ length: count }, (_, index) => ({
          sides,
          tone:
            mechanic.stateDieId
              ? mechanic.rollType === "damage"
                ? "damage"
                : "neutral"
              : !mechanic.dice && index === 0
              ? "hope"
              : !mechanic.dice && index === 1
                ? "fear"
                : mechanic.rollType === "damage"
                  ? "damage"
                  : "neutral",
        })),
        modifier,
        modifierSources: actionRollSources.length > 0 ? actionRollSources : undefined,
        source: runtimeSource(source, definition, feature, action, mechanic.id),
        spellcastSources,
        selectedSpellcastSource,
        damageType: mechanic.damageType,
        summary: mechanic.summary,
        additionalDiceSources: proficiencySources.length > 0
          ? proficiencySources.map((declaration) => declaration.source)
          : undefined,
      });
    } else if (mechanic.kind === "state") {
      cards = mutateCardState({
        character,
        cards,
        instanceId: source.id,
        featureId: feature.id,
        stateId: mechanic.stateId,
        operation: mechanic.operation,
        value: mechanic.operation === "set" && mechanic.value === undefined && mechanic.amount
          ? evaluateCardNumericExpression(mechanic.amount, context)
          : mechanic.value,
        amount: mechanic.amount
          ? evaluateCardNumericExpression(mechanic.amount, context)
          : undefined,
      });
    } else if (mechanic.kind === "external") {
      externalInstructions.push({
        id: `${source.id}:${feature.id}:${action.id}:${mechanic.id}`,
        target: mechanic.target,
        effect: mechanic.effect,
        amount: mechanic.amount
          ? evaluateCardNumericExpression(mechanic.amount, context)
          : undefined,
        source: runtimeSource(source, definition, feature, action, mechanic.id),
      });
    } else if (mechanic.kind === "rollTransform") {
      const completed = command.completedRoll;
      const featureKey = `${definition.id}#${feature.id}`;
      if (
        !completed ||
        completed.characterId !== character.id ||
        completed.rollType !== mechanic.rollType ||
        (mechanic.damageType !== undefined && completed.damageType !== mechanic.damageType) ||
        completed.appliedFeatureIds?.includes(featureKey)
      ) {
        // No roll of this kind made in the app: the player changes their own.
        const stateDie =
          mechanic.operation === "addStateDie"
            ? feature.states.find(
                (candidate): candidate is Extract<CardStateDefinition, { kind: "dicePool" | "stepDie" }> =>
                  candidate.id === mechanic.stateDieId &&
                  (candidate.kind === "dicePool" || candidate.kind === "stepDie"),
              )
            : undefined;
        manual(
          mechanic.id,
          mechanic.operation,
          mechanic.rollType,
          stateDie ? resolveCardStateDie(stateDie, character, cards) : undefined,
        );
        continue;
      }
      const addsDie = mechanic.operation === "addDamageDie" || mechanic.operation === "addStateDie";
      const selected = mechanic.operation === "rerollDuality"
        ? completed.dice.map((_, index) => index)
        : addsDie ? [] : (command.selectedDice ?? []);
      if (
        (!addsDie && selected.length === 0) ||
        selected.some(
          (index) => !Number.isInteger(index) || index < 0 || index >= completed.dice.length,
        ) ||
        (mechanic.eligibleFaces !== undefined &&
          selected.some(
            (index) => !mechanic.eligibleFaces!.includes(completed.dice[index]!.value),
          ))
      ) {
        throw new CardActionError("invalid-selection");
      }
      const selectedSet = new Set(selected);
      const random = command.random ?? Math.random;
      let dice = completed.dice.map((die, index) => {
        if (!selectedSet.has(index)) return { ...die };
        if (mechanic.operation === "doubleSelected") return { ...die, value: die.value * 2 };
        return { ...die, value: Math.floor(random() * die.sides) + 1 };
      });
      if (addsDie) {
        let sides = completed.dice[0]?.sides;
        if (mechanic.operation === "addStateDie") {
          const state = feature.states.find(
            (candidate): candidate is Extract<CardStateDefinition, { kind: "dicePool" | "stepDie" }> =>
              candidate.id === mechanic.stateDieId && (candidate.kind === "dicePool" || candidate.kind === "stepDie"),
          );
          if (!state) throw new CardActionError("invalid-state");
          sides = resolveCardStateDie(state, character, cards);
        }
        if (!sides) throw new CardActionError("invalid-roll-context");
        dice = [...dice, { sides, value: Math.floor(random() * sides) + 1, tone: completed.rollType === "damage" ? "damage" as const : "neutral" as const }];
      }
      transformedRolls.push({
        ...completed,
        id: `${completed.id}:${source.id}:${feature.id}`,
        dice,
        total: dice.reduce((total, die) => total + die.value, completed.modifier),
        previousResultId: completed.id,
        source: runtimeSource(source, definition, feature, action, mechanic.id),
        appliedFeatureIds: [...(completed.appliedFeatureIds ?? []), featureKey],
      });
    } else if (mechanic.kind === "selectedCardMove") {
      const selection = action.selections.find(
        (candidate) => candidate.id === mechanic.selectionId,
      );
      if (!selection) throw new CardActionError("invalid-selection");
      const selected = selectedCard(command, mechanic.selectionId, selection.zone);
      cards = updateDomainLocations(cards, {
        [selected.id]: mechanic.destination,
      });
    } else if (mechanic.kind === "cardSwap") {
      const incoming = selectedCard(command, mechanic.incomingSelectionId);
      if (mechanic.recallCost === "pay") {
        const incomingDefinition = definitionFor(incoming);
        if (incomingDefinition.family !== "domain") {
          throw new CardActionError("invalid-selection");
        }
        character = applyCharacterResource(
          character,
          cards,
          "stress",
          "mark",
          incomingDefinition.recallCost,
        );
      }
      cards = swapDomainCards(cards, source.id, incoming.id);
    } else if (mechanic.kind === "triggerMutation") {
      if (mechanic.operation === "swapDualityDice") {
        if (trigger?.kind === "dualityRoll") {
          triggerMutations.push({
            kind: "swapDualityDice",
            triggerId: trigger.id,
            hopeDie: trigger.fearDie,
            fearDie: trigger.hopeDie,
          });
        } else {
          manual(mechanic.id, "swapDualityDice", "duality");
        }
      } else if (mechanic.operation === "cancelFearGain") {
        if (trigger?.kind === "fearGain") {
          triggerMutations.push({ kind: "cancelFearGain", triggerId: trigger.id });
        } else {
          manual(mechanic.id, "cancelFearGain");
        }
      } else {
        if (!("target" in mechanic)) {
          throw new CardActionError("unsupported-mechanic");
        }
        // The replacement is the player's own mark; it needs no recorded event.
        character = applyCharacterResource(
          character,
          cards,
          mechanic.to.resource,
          mechanic.to.operation,
          amount,
        );
        if (
          trigger?.kind === "resourceChange" ||
          (trigger?.kind === "damage" && trigger.timing === "pending")
        ) {
          triggerMutations.push({
            kind: "replaceResource",
            triggerId: trigger.id,
            target: mechanic.target,
            from: mechanic.from,
            to: mechanic.to,
            amount,
          });
        }
      }
    } else {
      throw new CardActionError("unsupported-mechanic");
    }
  }

  return {
    character,
    cards,
    rollModifiers,
    triggerMutations,
    rollRequests,
    transformedRolls,
    externalInstructions,
    manualRollChanges,
  };
}
