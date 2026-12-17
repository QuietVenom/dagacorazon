import type {
  CardActionDefinition,
  CardFeatureDefinition,
} from "@/lib/card-types";

export interface CardCostChip {
  resource: "hope" | "stress" | "hp" | "armorSlots";
  amount: number;
}

/** The fixed player-owned costs an action declares among its steps. */
export function fixedActionCosts(
  feature: CardFeatureDefinition,
  action: CardActionDefinition,
): CardCostChip[] {
  const costIds = new Set(
    action.steps.filter((step) => step.role === "cost").map((step) => step.mechanicId),
  );
  return feature.mechanics.flatMap((mechanic) =>
    costIds.has(mechanic.id) &&
    mechanic.kind === "resource" &&
    (mechanic.operation === "spend" || mechanic.operation === "mark") &&
    mechanic.amount.kind === "constant"
      ? [{ resource: mechanic.resource, amount: mechanic.amount.value }]
      : [],
  );
}

/**
 * An action with nothing to fill in or look at before it applies: no amount,
 * choice, alternative or dice to roll. It runs from its button, without a
 * floating module. Its trigger does not matter: invoking the action is the
 * player's confirmation that the rule applies.
 *
 * A step that changes dice (a bonus, a reroll, an added die, a Duality Dice
 * swap) needs the module only while a roll made in the app is linked, because
 * the module shows that roll and lets the player pick its dice. With no linked
 * roll the step is table guidance and the button applies the owned effect.
 */
export function isOneStepAction(
  feature: CardFeatureDefinition,
  action: CardActionDefinition,
  options: { rollLinked?: boolean } = {},
): boolean {
  if ((action.inputs?.length ?? 0) > 0) return false;
  if (action.selections.length > 0) return false;
  if ((action.alternatives?.length ?? 0) > 0) return false;
  const stepIds = new Set(action.steps.map((step) => step.mechanicId));
  return !feature.mechanics.some(
    (mechanic) =>
      stepIds.has(mechanic.id) &&
      (mechanic.kind === "roll" ||
        (options.rollLinked === true &&
          (mechanic.kind === "rollTransform" ||
            mechanic.kind === "rollModifier" ||
            mechanic.kind === "triggerMutation"))),
  );
}

/** True when the action rolls a Spellcast Roll (Attack). */
export function rollsSpellcastAttack(
  feature: CardFeatureDefinition,
  action: CardActionDefinition,
): boolean {
  return action.steps.some((step) =>
    feature.mechanics.some(
      (mechanic) =>
        mechanic.id === step.mechanicId &&
        mechanic.kind === "roll" &&
        mechanic.rollType === "spellcast" &&
        mechanic.attack === true,
    ),
  );
}
