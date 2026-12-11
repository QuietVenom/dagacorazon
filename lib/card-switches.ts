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
  /**
   * Actions a state's own control already performs: the ones a switch
   * replaces, and the ones that only repeat a `−/+`. A card does not offer
   * them as buttons.
   */
  replacedActionIds: ReadonlySet<string>;
  /**
   * An action that stands for several with the same owned effect, by its ID,
   * with the IDs it stands for. The card names it after the feature.
   */
  mergedActionIds: ReadonlyMap<string, readonly string[]>;
  /**
   * Actions that are the options of one choice: each spends its own limited
   * use of the feature and asks for nothing. The card offers them as one
   * control named after the feature, where the player picks one and applies
   * it. Empty when the feature has no such group.
   */
  useChoiceActionIds: readonly string[];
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

/**
 * A step that changes nothing the Sheet holds: table guidance, or a roll
 * bonus the player adds by hand. A step that transforms dice (a reroll, an
 * added or doubled die, a swap) is guidance too unless a roll made in the app
 * is linked: then it changes that roll, so its action is a real control.
 */
const guidanceFor = (rollLinked: boolean) => (mechanic: CardMechanic) =>
  mechanic.kind === "external" ||
  mechanic.kind === "rollModifier" ||
  ((mechanic.kind === "rollTransform" || mechanic.kind === "triggerMutation") &&
    !rollLinked);

/** Nothing to choose or enter, and no dice of its own to roll. */
const asksNothing = (
  action: CardActionDefinition,
  mechanics: readonly CardMechanic[],
) =>
  (action.inputs?.length ?? 0) === 0 &&
  action.selections.length === 0 &&
  (action.alternatives?.length ?? 0) === 0 &&
  !mechanics.some((mechanic) => mechanic.kind === "roll");

const STEPPED_KINDS = new Set(["counter", "tokens", "dicePool", "stepDie"]);
const STEP_OPERATIONS = new Set(["increment", "decrement", "spend", "advance"]);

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
 * - An action that only moves a counter, a pool, or a step die by one (plus
 *   guidance) repeats that state's `−/+` and is replaced by it.
 * - An action that changes nothing the Sheet holds is not offered: the card's
 *   text says it. One that only marks its use is the use's own check box.
 * - Actions of one feature with the same owned effect (the same cost, the
 *   same use) are offered once.
 * - Two or more actions that each spend their own limited use of the feature
 *   and ask for nothing are the options of one choice, offered as one control.
 */
export function resolveFeatureSwitches(
  feature: CardFeatureDefinition,
  options: {
    /** A roll made in the app is available for this card's actions to change. */
    rollLinked?: boolean;
  } = {},
): FeatureSwitches {
  const isGuidance = guidanceFor(options.rollLinked === true);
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
        asksNothing(action, mechanics) &&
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

  // An action that only moves a counter, a token or dice pool, or a step die
  // by one repeats that state's own `−/+`.
  const stateKind = new Map(feature.states.map((state) => [state.id, state.kind]));
  const stepsByOne = (mechanic: CardMechanic) =>
    mechanic.kind === "state" &&
    STEPPED_KINDS.has(stateKind.get(mechanic.stateId) ?? "") &&
    STEP_OPERATIONS.has(mechanic.operation) &&
    (!("amount" in mechanic) ||
      mechanic.amount === undefined ||
      (mechanic.amount.kind === "constant" && mechanic.amount.value === 1));
  for (const action of feature.actions) {
    const mechanics = stepsOf(action);
    if (
      action.usageStateId === undefined &&
      asksNothing(action, mechanics) &&
      mechanics.some(stepsByOne) &&
      mechanics.every((mechanic) => stepsByOne(mechanic) || isGuidance(mechanic))
    ) {
      replaced.add(action.id);
    }
  }

  // Options of one choice: manual actions that ask for nothing, each with its
  // own limited use. They are one control, whether or not an option changes
  // anything else, so every option is offered in the same place.
  const choiceOptions = feature.actions.filter(
    (action) =>
      !replaced.has(action.id) &&
      action.trigger.kind === "manual" &&
      action.usageStateId !== undefined &&
      needsNothing(action, stepsOf(action)),
  );
  const useChoice =
    choiceOptions.length >= 2 &&
    new Set(choiceOptions.map((action) => action.usageStateId)).size === choiceOptions.length
      ? choiceOptions.map((action) => action.id)
      : [];
  for (const id of useChoice) replaced.add(id);

  // What an action changes on the Sheet, leaving guidance out: its use and
  // its owned steps. Undefined when the action asks for something first (an
  // amount, a choice, dice, or an alternative that itself changes the Sheet).
  const ownedEffect = (action: CardActionDefinition): string | undefined => {
    const mechanics = stepsOf(action);
    if (
      (action.inputs?.length ?? 0) > 0 ||
      action.selections.length > 0 ||
      mechanics.some((mechanic) => mechanic.kind === "roll")
    ) {
      return undefined;
    }
    for (const alternative of action.alternatives ?? []) {
      const steps = alternative.steps.flatMap((step) => {
        const mechanic = mechanicById.get(step.mechanicId);
        return mechanic ? [mechanic] : [];
      });
      if (!steps.every(isGuidance)) return undefined;
    }
    const owned = mechanics
      .filter((mechanic) => !isGuidance(mechanic))
      .map((mechanic) => mechanic.id)
      .sort();
    return JSON.stringify([action.usageStateId ?? null, owned]);
  };

  const merged = new Map<string, string[]>();
  const byEffect = new Map<string, CardActionDefinition[]>();
  for (const action of feature.actions) {
    if (replaced.has(action.id)) continue;
    const effect = ownedEffect(action);
    if (effect === undefined) continue;
    const [, owned] = JSON.parse(effect) as [string | null, string[]];
    if (owned.length === 0) {
      // Nothing but guidance: the card's text says it. With a use, the use's
      // own check box is the whole effect.
      replaced.add(action.id);
      continue;
    }
    byEffect.set(effect, [...(byEffect.get(effect) ?? []), action]);
  }
  // Several actions with the same owned effect are one control: they differ
  // only in what the player applies by hand.
  for (const group of byEffect.values()) {
    if (group.length < 2) continue;
    const kept =
      group.find((action) => (action.alternatives?.length ?? 0) === 0) ?? group[0];
    merged.set(
      kept.id,
      group.map((action) => action.id),
    );
    for (const action of group) {
      if (action !== kept) replaced.add(action.id);
    }
  }
  return {
    switches,
    replacedActionIds: replaced,
    mergedActionIds: merged,
    useChoiceActionIds: useChoice,
  };
}
