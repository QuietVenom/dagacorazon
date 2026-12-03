import type {
  CardActionDefinition,
  CardFeatureDefinition,
  CardMechanic,
  CardStateDefinition,
} from "@/lib/card-types";

type SwitchValue = boolean | string;

/** A state with two positions, shown on a card as one switch. */
export interface FeatureSwitch {
  stateId: string;
  on: SwitchValue;
  off: SwitchValue;
  /**
   * The action that turning the switch on runs, with its cost and its use.
   * Absent when turning it on is a plain change of the state.
   */
  activationActionId?: string;
}

export interface FeatureSwitches {
  switches: FeatureSwitch[];
  /** Actions the switch replaces; a card does not offer them as buttons. */
  replacedActionIds: ReadonlySet<string>;
}

/** The two positions of a state, or undefined when it is not a switch. */
export function switchPositions(
  state: CardStateDefinition,
): { on: SwitchValue; off: SwitchValue } | undefined {
  if (state.kind === "toggle") return { on: true, off: false };
  if (state.kind === "mode" && state.options.length === 2) {
    const on = state.options.find((option) => option !== state.default);
    return on === undefined ? undefined : { on, off: state.default };
  }
  return undefined;
}

/** A step that changes nothing the Sheet holds: it is table guidance. */
const isGuidance = (mechanic: CardMechanic) =>
  mechanic.kind === "external" || mechanic.kind === "rollModifier";

const sets = (mechanic: CardMechanic, stateId: string, value: SwitchValue) =>
  mechanic.kind === "state" &&
  mechanic.stateId === stateId &&
  mechanic.operation === "set" &&
  mechanic.value === value;

/** Nothing to provide before the action applies: no amount, choice, or dice. */
const needsNothing = (
  action: CardActionDefinition,
  mechanics: readonly CardMechanic[],
) =>
  (action.inputs?.length ?? 0) === 0 &&
  action.selections.length === 0 &&
  (action.alternatives?.length ?? 0) === 0 &&
  !mechanics.some(
    (mechanic) => mechanic.kind === "roll" || mechanic.kind === "rollTransform",
  );

/**
 * How a feature's two-position states are offered on a card, read from its
 * declarations alone. One rule for every card:
 *
 * - An action that only moves the switch (plus table guidance) is the switch
 *   itself, so it is replaced by it, on or off.
 * - When exactly one action turns the switch on and also does more (a cost, a
 *   use, another state), turning the switch on runs that action, and the
 *   action is not offered again as a button.
 * - When turning it on for free is itself a declared action, or more than one
 *   action turns it on, the switch stays a plain change and the other actions
 *   keep their buttons.
 * - Turning the switch off is always a plain change: it never restores a use
 *   or a cost.
 */
export function resolveFeatureSwitches(
  feature: CardFeatureDefinition,
): FeatureSwitches {
  const mechanicById = new Map(
    feature.mechanics.map((mechanic) => [mechanic.id, mechanic]),
  );
  const stepsOf = (action: CardActionDefinition) =>
    action.steps.flatMap((step) => {
      const mechanic = mechanicById.get(step.mechanicId);
      return mechanic ? [mechanic] : [];
    });

  const switches: FeatureSwitch[] = [];
  const replaced = new Set<string>();

  for (const state of feature.states) {
    const positions = switchPositions(state);
    if (!positions) continue;
    const { on, off } = positions;

    const turnsOn: { action: CardActionDefinition; bare: boolean }[] = [];
    for (const action of feature.actions) {
      const mechanics = stepsOf(action);
      const movesOn = mechanics.some((mechanic) => sets(mechanic, state.id, on));
      const movesOff = mechanics.some((mechanic) => sets(mechanic, state.id, off));
      if (!movesOn && !movesOff) continue;
      // Bare: the switch and nothing else the Sheet holds.
      const bare =
        action.usageStateId === undefined &&
        needsNothing(action, mechanics) &&
        mechanics.every(
          (mechanic) =>
            sets(mechanic, state.id, on) ||
            sets(mechanic, state.id, off) ||
            isGuidance(mechanic),
        );
      if (bare) replaced.add(action.id);
      if (movesOn) turnsOn.push({ action, bare });
    }

    const paid = turnsOn.filter((entry) => !entry.bare);
    const freeIsDeclared = turnsOn.some((entry) => entry.bare);
    const activation =
      !freeIsDeclared &&
      paid.length === 1 &&
      needsNothing(paid[0].action, stepsOf(paid[0].action))
        ? paid[0].action
        : undefined;
    if (activation) replaced.add(activation.id);
    switches.push({
      stateId: state.id,
      on,
      off,
      ...(activation ? { activationActionId: activation.id } : {}),
    });
  }
  return { switches, replacedActionIds: replaced };
}
