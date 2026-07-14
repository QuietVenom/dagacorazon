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
 * A manual action whose effect is fully declared: no amount, choice,
 * alternative, roll or dice selection to provide before it applies.
 */
export function isOneStepAction(
  feature: CardFeatureDefinition,
  action: CardActionDefinition,
): boolean {
  if (action.trigger.kind !== "manual") return false;
  if ((action.inputs?.length ?? 0) > 0) return false;
  if (action.selections.length > 0) return false;
  if ((action.alternatives?.length ?? 0) > 0) return false;
  const stepIds = new Set(action.steps.map((step) => step.mechanicId));
  return !feature.mechanics.some(
    (mechanic) =>
      stepIds.has(mechanic.id) &&
      (mechanic.kind === "roll" || mechanic.kind === "rollTransform"),
  );
}
