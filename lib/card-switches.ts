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

/**
 * A state with three or more positions that actions of its feature choose,
 * shown on a card as one group of check boxes in place of those buttons: one stays on, picking another replaces it, and picking the one that
 * is on clears it when the state has an empty position.
 */
export interface FeatureOptionChoice {
  stateId: string;
  /** The position with nothing chosen; absent when one is always chosen. */
  empty?: string;
  options: {
    value: string;
    /** The action that choosing this option runs, with its cost and use. */
    activationActionId?: string;
  }[];
}

export interface FeatureSwitches {
  switches: FeatureSwitch[];
  /** Multi-position states offered as check boxes, with what each runs. */
  optionChoices: FeatureOptionChoice[];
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

/** The declared value of a mode's default that means "nothing chosen". */
export const EMPTY_MODE_OPTION = "none";
/** More options than this stay a drop-down: a row of boxes would not fit. */
const MAX_OPTION_BOXES = 6;

/**
 * The options of a multi-position mode offered as check boxes, or undefined
 * when the state is a switch, is not a mode, or has too many options.
 */
function optionPositions(
  state: CardStateDefinition,
): { empty?: string; options: readonly string[] } | undefined {
  if (state.kind !== "mode" || state.options.length < 3) return undefined;
  const empty =
    state.default === EMPTY_MODE_OPTION ? EMPTY_MODE_OPTION : undefined;
  const options = state.options.filter((option) => option !== empty);
  return options.length > MAX_OPTION_BOXES ? undefined : { empty, options };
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
  // A state held by another card is not this feature's switch.
  mechanic.on === undefined &&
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
 * - A state with more positions follows the same rule for each option: its
 *   check box is the action that only chooses it, and runs the one action
 *   that chooses it and does more. Clearing the choice is a plain change.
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
  const optionChoices: FeatureOptionChoice[] = [];
  const replaced = new Set<string>();

  /**
   * What choosing one position of a state means: the actions that only move
   * the state among `positions` are the control itself (replaced), and the
   * single action that chooses `value` and does more is what choosing it runs.
   */
  const resolvePosition = (
    stateId: string,
    value: SwitchValue,
    positions: readonly SwitchValue[],
  ): CardActionDefinition | undefined => {
    const moves = (mechanic: CardMechanic) =>
      positions.some((position) => sets(mechanic, stateId, position));
    const chooses: { action: CardActionDefinition; bare: boolean }[] = [];
    for (const action of feature.actions) {
      const mechanics = stepsOf(action);
      if (!mechanics.some(moves)) continue;
      // Bare: the state and nothing else the Sheet holds.
      const bare =
        action.usageStateId === undefined &&
        asksNothing(action, mechanics) &&
        mechanics.every((mechanic) => moves(mechanic) || isGuidance(mechanic));
      if (bare) replaced.add(action.id);
      if (mechanics.some((mechanic) => sets(mechanic, stateId, value))) {
        chooses.push({ action, bare });
      }
    }
    const paid = chooses.filter((entry) => !entry.bare);
    const freeIsDeclared = chooses.some((entry) => entry.bare);
    const activation =
      !freeIsDeclared &&
      paid.length === 1 &&
      needsNothing(paid[0].action, stepsOf(paid[0].action))
        ? paid[0].action
        : undefined;
    if (activation) replaced.add(activation.id);
    return activation;
  };

  for (const state of feature.states) {
    const positions = switchPositions(state);
    if (positions) {
      const { on, off } = positions;
      const activation = resolvePosition(state.id, on, [on, off]);
      switches.push({
        stateId: state.id,
        on,
        off,
        ...(activation ? { activationActionId: activation.id } : {}),
      });
      continue;
    }
    const choice = optionPositions(state);
    if (!choice) continue;
    const all = [...choice.options, ...(choice.empty ? [choice.empty] : [])];
    // Boxes replace buttons that choose an option. A mode no action chooses
    // keeps its drop-down: there is nothing to merge.
    const chosenByAction = feature.actions.some((action) =>
      stepsOf(action).some((mechanic) =>
        all.some((position) => sets(mechanic, state.id, position)),
      ),
    );
    if (!chosenByAction) continue;
    optionChoices.push({
      stateId: state.id,
      ...(choice.empty ? { empty: choice.empty } : {}),
      options: choice.options.map((value) => {
        const activation = resolvePosition(state.id, value, all);
        return {
          value,
          ...(activation ? { activationActionId: activation.id } : {}),
        };
      }),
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
    optionChoices,
    replacedActionIds: replaced,
    mergedActionIds: merged,
    useChoiceActionIds: useChoice,
  };
}
