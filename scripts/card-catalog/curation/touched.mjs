import {
  constant,
  reference,
  triggerReference,
  loadoutCondition,
  toggleCondition,
  usage,
} from "../dsl.mjs";

import { slugify } from "../text.mjs";

export const buildTouchedFeature = ({ key, touchedStats }) => {
  const domain = `${key[0].toUpperCase()}${key.slice(1)}`;
  if (domain === "Midnight") {
    return {
      mechanicalCoverage: "partial",
      activation: loadoutCondition(domain),
      // "Once per rest, when you have 0 Hope and the GM would gain a Fear, you
      // can gain a Hope instead." The Sheet owns the Hope and the use; the
      // GM's Fear is resolved by the GM.
      states: [usage("zero-hope-use", "Hope instead of Fear", "rest", "onActivation")],
      mechanics: [
        {
          id: "zero-hope-gain",
          kind: "resource",
          resource: "hope",
          operation: "gain",
          amount: constant(1),
          condition: loadoutCondition(domain),
        },
        {
          id: "mark-stress",
          kind: "resource",
          resource: "stress",
          operation: "mark",
          amount: constant(1),
          condition: loadoutCondition(domain),
        },
      ],
      actions: [
        {
          id: "gain-hope-at-zero",
          trigger: { kind: "manual" },
          condition: { kind: "characterResource", resource: "hope", operator: "eq", value: 0 },
          selections: [],
          steps: [{ mechanicId: "zero-hope-gain", role: "effect" }],
          usageStateId: "zero-hope-use",
        },
        {
          id: "mark-stress",
          trigger: { kind: "manual" },
          selections: [],
          steps: [{ mechanicId: "mark-stress", role: "cost" }],
        },
      ],
    };
  }
  const states = [];
  const mechanics = touchedStats.map(({ stat, value }) => ({
    id: `${slugify(stat)}-bonus`,
    kind: "statModifier",
    stat,
    operation: "add",
    value: constant(value),
    condition: loadoutCondition(domain),
  }));

  if (domain === "Arcana") states.push(usage("swap-dice-use", "Switch Hope and Fear Dice", "rest"));
  if (domain === "Bone") {
    states.push(usage("avoid-attack-use", "Cause an attack to fail", "rest", "onActivation"));
    mechanics.push({
      id: "avoid-attack-hope",
      kind: "resource",
      resource: "hope",
      operation: "spend",
      amount: constant(3),
      condition: loadoutCondition(domain),
    });
  }
  if (domain === "Codex") {
    states.push(
      usage("free-recall-use", "Free Recall", "rest", "onActivation"),
    );
    mechanics.push(
      {
        id: "empower-spellcast-stress",
        kind: "resource",
        resource: "stress",
        operation: "mark",
        amount: constant(1),
        condition: loadoutCondition(domain),
      },
      {
        id: "empower-spellcast-bonus",
        kind: "rollModifier",
        rollType: "spellcast",
        operation: "add",
        value: reference("proficiency"),
        appliesTo: "triggeringRoll",
        condition: loadoutCondition(domain),
      },
      {
        id: "free-recall-swap",
        kind: "cardSwap",
        outgoing: "self",
        incomingSelectionId: "vault-card",
        recallCost: "ignore",
        condition: loadoutCondition(domain),
      },
    );
  }
  if (domain === "Midnight") states.push(usage("zero-hope-use", "Zero Hope Benefit", "rest", "onActivation"));
  if (domain === "Sage") {
    states.push(
      {
        id: "natural-environment",
        kind: "toggle",
        label: "Natural Environment",
        default: false,
      },
      usage("double-trait-use", "Double Agility or Instinct", "rest", "onActivation"),
    );
    mechanics.push({
      id: "natural-spellcast-bonus",
      kind: "statModifier",
      stat: "spellcastRolls",
      operation: "add",
      value: constant(2),
      condition: {
        kind: "all",
        conditions: [
          loadoutCondition(domain),
          toggleCondition("natural-environment"),
        ],
      },
    });
  }
  if (domain === "Splendor") states.push(usage("damage-substitution-use", "Damage Substitution", "longRest", "onActivation"));

  if (domain === "Arcana") {
    states[0] = usage("swap-dice-use", "Switch Hope and Fear Dice", "rest", "onActivation");
    mechanics.push({
      id: "swap-duality-dice",
      kind: "triggerMutation",
      operation: "swapDualityDice",
      condition: loadoutCondition(domain),
    });
  }
  if (domain === "Sage") {
    mechanics.push(
      // "Once per rest, you can double your Agility or Instinct when making a
      // roll that uses that trait." The card prepares that Duality Roll.
      {
        id: "double-agility",
        kind: "roll",
        rollType: "trait",
        trait: "agility",
        modifier: reference("trait", { trait: "agility", multiplier: 2 }),
        condition: loadoutCondition(domain),
      },
      {
        id: "double-instinct",
        kind: "roll",
        rollType: "trait",
        trait: "instinct",
        modifier: reference("trait", { trait: "instinct", multiplier: 2 }),
        condition: loadoutCondition(domain),
      },
    );
  }
  if (domain === "Valor") {
    mechanics.push({
      id: "clear-armor-slot",
      kind: "resource",
      resource: "armorSlots",
      operation: "clear",
      amount: constant(1),
      condition: loadoutCondition(domain),
    });
  }
  if (domain === "Midnight") {
    mechanics.push(
      {
        id: "zero-hope-gain",
        kind: "resource",
        resource: "hope",
        operation: "gain",
        amount: constant(1),
        condition: loadoutCondition(domain),
      },
      {
        id: "cancel-gm-fear",
        kind: "triggerMutation",
        operation: "cancelFearGain",
        condition: loadoutCondition(domain),
      },
      {
        id: "fear-die-stress",
        kind: "resource",
        resource: "stress",
        operation: "mark",
        amount: constant(1),
        condition: loadoutCondition(domain),
      },
      {
        id: "fear-die-damage",
        kind: "rollModifier",
        rollType: "damage",
        operation: "add",
        value: triggerReference("fearDie"),
        appliesTo: "relatedDamageRoll",
        condition: loadoutCondition(domain),
      },
    );
  }
  if (domain === "Grace") {
    mechanics.push(
      {
        id: "replace-stress-with-armor",
        kind: "triggerMutation",
        operation: "replaceResource",
        target: "self",
        from: { resource: "stress", operation: "mark" },
        to: { resource: "armorSlots", operation: "mark" },
        amount: constant(1),
        condition: loadoutCondition(domain),
      },
    );
  }

  const touchedActions = {
    Arcana: [
      {
        id: "swap-duality-dice",
        trigger: { kind: "dualityRoll", timing: "resolved" },
        selections: [],
        steps: [{ mechanicId: "swap-duality-dice", role: "effect" }],
        usageStateId: "swap-dice-use",
      },
    ],
    Bone: [
      {
        id: "avoid-attack",
        trigger: { kind: "incomingAttack", timing: "succeeded" },
        selections: [],
        steps: [
          { mechanicId: "avoid-attack-hope", role: "cost" },
        ],
        usageStateId: "avoid-attack-use",
      },
    ],
    Sage: [
      {
        id: "double-trait",
        trigger: { kind: "manual" },
        selections: [],
        steps: [],
        alternatives: [
          { id: "agility", label: "Agility", steps: [{ mechanicId: "double-agility", role: "effect" }] },
          { id: "instinct", label: "Instinct", steps: [{ mechanicId: "double-instinct", role: "effect" }] },
        ],
        usageStateId: "double-trait-use",
      },
    ],
    Valor: [
      {
        id: "recover-armor",
        trigger: { kind: "damage", timing: "completed", direction: "incoming" },
        condition: { kind: "damageMarks", minimumHp: 1, armorSlots: 0 },
        selections: [],
        steps: [{ mechanicId: "clear-armor-slot", role: "effect" }],
      },
    ],
    Splendor: [
      // "Once per long rest, when incoming damage would require you to mark a
      // number of Hit Points, you can choose to mark that much Stress or spend
      // that much Hope instead." A use mark; the player applies the marks.
      {
        id: "substitute-damage",
        trigger: { kind: "manual" },
        selections: [],
        steps: [],
        usageStateId: "damage-substitution-use",
      },
    ],
    Midnight: [
      {
        id: "replace-fear-with-hope",
        trigger: { kind: "fearGain", timing: "pending", recipient: "gm" },
        condition: { kind: "characterResource", resource: "hope", operator: "eq", value: 0 },
        selections: [],
        steps: [
          { mechanicId: "zero-hope-gain", role: "effect" },
          { mechanicId: "cancel-gm-fear", role: "effect" },
        ],
        usageStateId: "zero-hope-use",
      },
      {
        id: "add-fear-die-to-damage",
        trigger: { kind: "attack", timing: "succeeded" },
        selections: [],
        steps: [
          { mechanicId: "fear-die-stress", role: "cost" },
          { mechanicId: "fear-die-damage", role: "effect" },
        ],
      },
    ],
    Grace: [
      {
        id: "mark-armor-instead-of-stress",
        trigger: { kind: "resourceChange", timing: "pending", resource: "stress", target: "self" },
        selections: [],
        steps: [{ mechanicId: "replace-stress-with-armor", role: "effect" }],
      },
    ],
  };

  return {
    mechanicalCoverage: domain === "Grace" ? "partial" : "structured",
    activation: loadoutCondition(domain),
    states,
    mechanics,
    actions: domain === "Codex"
      ? [
          {
            id: "empower-spellcast",
            trigger: {
              kind: "roll",
              rollType: "spellcast",
              timing: "unresolved",
            },
            selections: [],
            steps: [
              { mechanicId: "empower-spellcast-stress", role: "cost" },
              { mechanicId: "empower-spellcast-bonus", role: "effect" },
            ],
          },
          {
            id: "free-recall",
            trigger: { kind: "manual" },
            selections: [
              {
                id: "vault-card",
                kind: "card",
                family: "domain",
                zone: "vault",
                count: 1,
              },
            ],
            steps: [{ mechanicId: "free-recall-swap", role: "effect" }],
            usageStateId: "free-recall-use",
          },
        ]
      : (touchedActions[domain] ?? []),
  };
};
