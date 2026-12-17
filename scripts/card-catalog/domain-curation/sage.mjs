const roll = (manualAction, {
  id = "spellcast-roll",
  rollType = "spellcast",
  difficulty,
  dice,
  damageType,
}) => ({
  id,
  kind: "roll",
  rollType,
  ...(rollType === "spellcast" ? { trait: "spellcast" } : {}),
  ...(difficulty === undefined ? {} : { difficulty }),
  ...(dice === undefined ? {} : { dice }),
  ...(damageType === undefined ? {} : { damageType }),
});

const rollAction = (manualAction, mechanicId) =>
  manualAction(mechanicId, [{ mechanicId, role: "effect" }]);

const spendHope = (constant, amount = 1, id = "spend-hope") => ({
  id,
  kind: "resource",
  resource: "hope",
  operation: "spend",
  amount: constant(amount),
});

const markStress = (constant, amount = 1, id = "mark-stress") => ({
  id,
  kind: "resource",
  resource: "stress",
  operation: "mark",
  amount: constant(amount),
});

export const manifest = {
  key: "sage",
  touchedStats: [],
  entries: [
    {
      cardId: "domain.sage.gifted-tracker",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [{
          id: "spend-hope",
          kind: "resource",
          resource: "hope",
          operation: "spend",
          amount: reference("actionInput", { inputId: "hope" }),
        }],
        actions: [manualAction("spend-hope", [
          { mechanicId: "spend-hope", role: "cost" },
        ], {
          inputs: [input(
            "hope",
            "Hope",
            constant(1),
            reference("resource", { resource: "hope", resourceValue: "current" }),
            1,
          )],
        })],
      }),
    },
    {
      cardId: "domain.sage.natures-tongue",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [spendHope(constant)],
        actions: [manualAction("spend-hope", [
          { mechanicId: "spend-hope", role: "cost" },
        ])],
      }),
    },
    {
      cardId: "domain.sage.vicious-entangle",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          roll(manualAction, {}),
          roll(manualAction, {
            id: "damage-roll",
            rollType: "damage",
            damageType: "physical",
            dice: { count: constant(1), die: 8, modifier: constant(1) },
          }),
          spendHope(constant),
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          rollAction(manualAction, "damage-roll"),
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
        ],
      }),
    },
    {
      cardId: "domain.sage.conjure-swarm",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "beetles-active",
          kind: "toggle",
          label: "Armored Beetles Active",
          default: false,
        }],
        mechanics: [
          markStress(constant),
          { id: "conjure-beetles", kind: "state", stateId: "beetles-active", operation: "set", value: true },
          spendHope(constant),
          roll(manualAction, {}),
          roll(manualAction, {
            id: "fire-flies-damage-roll",
            rollType: "damage",
            damageType: "magic",
            dice: { count: constant(2), die: 8, modifier: constant(3) },
          }),
        ],
        actions: [
          // The switch's activation: turning it on marks the Stress.
          manualAction("conjure-beetles", [
            { mechanicId: "mark-stress", role: "cost" },
            { mechanicId: "conjure-beetles", role: "effect" },
          ]),
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
          rollAction(manualAction, "spellcast-roll"),
          rollAction(manualAction, "fire-flies-damage-roll"),
        ],
      }),
    },
    {
      cardId: "domain.sage.natural-familiar",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          spendHope(constant),
          markStress(constant),
          roll(manualAction, {}),
        ],
        actions: [
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }]),
          rollAction(manualAction, "spellcast-roll"),
        ],
      }),
    },
    {
      cardId: "domain.sage.corrosive-projectile",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          roll(manualAction, {}),
          roll(manualAction, {
            id: "damage-roll",
            rollType: "damage",
            damageType: "magic",
            dice: {
              count: reference("proficiency"),
              die: 6,
              modifier: constant(4),
            },
          }),
          {
            id: "mark-stress",
            kind: "resource",
            resource: "stress",
            operation: "mark",
            amount: reference("actionInput", { inputId: "stress" }),
          },
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          rollAction(manualAction, "damage-roll"),
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }], {
            inputs: [input(
              "stress",
              "Stress",
              constant(2),
              reference("resource", {
                resource: "stress",
                resourceValue: "remainingCapacity",
              }),
              2,
            )],
          }),
        ],
      }),
    },
    {
      cardId: "domain.sage.towering-stalk",
      featureId: "main",
      build: ({ constant, reference, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("conjure-use", "Conjure Towering Stalk", "rest", "onActivation")],
        mechanics: [
          markStress(constant),
          roll(manualAction, {}),
          roll(manualAction, {
            id: "damage-roll",
            rollType: "damage",
            damageType: "physical",
            dice: { count: reference("proficiency"), die: 8 },
          }),
        ],
        actions: [
          manualAction("conjure-stalk", [], { usageStateId: "conjure-use" }),
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }]),
          rollAction(manualAction, "spellcast-roll"),
          rollAction(manualAction, "damage-roll"),
        ],
      }),
    },
    {
      cardId: "domain.sage.death-grip",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          roll(manualAction, {}),
          roll(manualAction, {
            id: "damage-roll",
            rollType: "damage",
            damageType: "physical",
            dice: { count: constant(3), die: 6, modifier: constant(2) },
          }),
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          rollAction(manualAction, "damage-roll"),
        ],
      }),
    },
    {
      cardId: "domain.sage.healing-field",
      featureId: "main",
      build: ({ constant, usage }) => ({
        mechanicalCoverage: "partial",
        states: [usage("healing-field-use", "Healing Field", "longRest", "onActivation")],
        mechanics: [
          { id: "clear-one-hp", kind: "resource", resource: "hp", operation: "clear", amount: constant(1) },
          spendHope(constant, 2, "spend-two-hope"),
          { id: "clear-two-hp", kind: "resource", resource: "hp", operation: "clear", amount: constant(2) },
        ],
        actions: [{
          id: "healing-field",
          trigger: { kind: "manual" },
          selections: [],
          steps: [],
          alternatives: [
            {
              id: "clear-one-hp",
              label: "Clear 1 Hit Point",
              steps: [{ mechanicId: "clear-one-hp", role: "effect" }],
            },
            {
              id: "spend-hope-and-clear-two-hp",
              label: "Spend 2 Hope & Clear 2 Hit Points",
              steps: [
                { mechanicId: "spend-two-hope", role: "cost" },
                { mechanicId: "clear-two-hp", role: "effect" },
              ],
            },
          ],
          usageStateId: "healing-field-use",
        }],
      }),
    },
    {
      cardId: "domain.sage.thorn-skin",
      featureId: "main",
      build: ({ constant, reference, usage, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [
          {
            id: "current-tokens",
            kind: "tokens",
            label: "Current Tokens",
            minimum: 0,
            maximum: reference("spellcastTrait", { min: 1 }),
            transitions: [{ event: "rest", operation: "clear" }],
          },
          usage("thorn-skin-use", "Thorn Skin", "rest", "onActivation"),
        ],
        mechanics: [
          spendHope(constant),
          {
            id: "fill-tokens",
            kind: "state",
            stateId: "current-tokens",
            operation: "set",
            amount: reference("spellcastTrait", { min: 1 }),
          },
          {
            id: "spend-tokens",
            kind: "state",
            stateId: "current-tokens",
            operation: "spend",
            amount: reference("actionInput", { inputId: "tokens" }),
          },
          roll(manualAction, {
            id: "feature-roll",
            rollType: "feature",
            dice: {
              count: reference("actionInput", { inputId: "tokens" }),
              die: 6,
            },
          }),
        ],
        actions: [
          manualAction("activate-thorn-skin", [
            { mechanicId: "spend-hope", role: "cost" },
            { mechanicId: "fill-tokens", role: "effect" },
          ], { usageStateId: "thorn-skin-use" }),
          manualAction("spend-tokens-and-roll", [
            { mechanicId: "spend-tokens", role: "cost" },
            { mechanicId: "feature-roll", role: "effect" },
          ], {
            inputs: [input(
              "tokens",
              "Tokens Spent",
              constant(1),
              reference("tracker", { trackerId: "current-tokens" }),
              1,
            )],
          }),
        ],
      }),
    },
    {
      cardId: "domain.sage.wild-fortress",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "dome-hit-points",
          kind: "counter",
          label: "Dome Hit Points",
          initial: constant(0),
          minimum: 0,
          maximum: constant(3),
        }],
        mechanics: [
          roll(manualAction, { difficulty: 13 }),
          spendHope(constant, 2, "spend-two-hope"),
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          manualAction("spend-two-hope", [{ mechanicId: "spend-two-hope", role: "cost" }]),
        ],
      }),
    },
    {
      cardId: "domain.sage.conjured-steeds",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [{
          id: "spend-hope",
          kind: "resource",
          resource: "hope",
          operation: "spend",
          amount: reference("actionInput", { inputId: "hope" }),
        }],
        actions: [manualAction("spend-hope", [
          { mechanicId: "spend-hope", role: "cost" },
        ], {
          inputs: [input(
            "hope",
            "Hope",
            constant(1),
            reference("resource", { resource: "hope", resourceValue: "current" }),
            1,
          )],
        })],
      }),
    },
    {
      cardId: "domain.sage.forager",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [roll(manualAction, {
          id: "feature-roll",
          rollType: "feature",
          dice: { count: constant(1), die: 6 },
        })],
        actions: [rollAction(manualAction, "feature-roll")],
      }),
    },
    {
      cardId: "domain.sage.wild-surge",
      featureId: "main",
      build: ({ constant, reference, usage, manualAction, modeCondition }) => ({
        mechanicalCoverage: "partial",
        states: [
          {
            id: "surging",
            kind: "mode",
            label: "Wild Surge",
            options: ["inactive", "active"],
            default: "inactive",
            transitions: [{ event: "rest", operation: "clear" }],
          },
          {
            id: "wild-surge-die",
            kind: "stepDie",
            label: "Wild Surge Die",
            die: 6,
            initialFace: 1,
            overflow: { stateId: "surging", value: "inactive" },
            transitions: [{ event: "rest", operation: "clear" }],
          },
          usage("wild-surge-use", "Wild Surge", "longRest", "onActivation"),
        ],
        mechanics: [
          markStress(constant),
          { id: "start-surge", kind: "state", stateId: "surging", operation: "set", value: "active" },
          { id: "reset-die", kind: "state", stateId: "wild-surge-die", operation: "set", value: 1 },
          // The die's current value on every Duality Roll while the mode is on.
          {
            id: "roll-bonus",
            kind: "statModifier",
            stat: "actionRolls",
            operation: "add",
            value: reference("tracker", { trackerId: "wild-surge-die" }),
            condition: modeCondition("surging", "active"),
          },
        ],
        actions: [manualAction("activate-wild-surge", [
          { mechanicId: "mark-stress", role: "cost" },
          { mechanicId: "start-surge", role: "effect" },
          { mechanicId: "reset-die", role: "effect" },
        ], { usageStateId: "wild-surge-use" })],
      }),
    },
    {
      cardId: "domain.sage.forest-sprites",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          roll(manualAction, { difficulty: 13 }),
          {
            id: "spend-hope",
            kind: "resource",
            resource: "hope",
            operation: "spend",
            amount: reference("actionInput", { inputId: "hope" }),
          },
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }], {
            inputs: [input(
              "hope",
              "Hope",
              constant(1),
              reference("resource", { resource: "hope", resourceValue: "current" }),
              1,
            )],
          }),
        ],
      }),
    },
    {
      cardId: "domain.sage.rejuvenation-barrier",
      featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("barrier-use", "Rejuvenation Barrier", "rest", "manual")],
        mechanics: [
          roll(manualAction, { difficulty: 15 }),
          roll(manualAction, {
            id: "feature-roll",
            rollType: "feature",
            dice: { count: constant(1), die: 4 },
          }),
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          rollAction(manualAction, "feature-roll"),
        ],
      }),
    },
    {
      cardId: "domain.sage.fane-of-the-wilds",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "current-tokens",
          kind: "tokens",
          label: "Current Tokens",
          minimum: 0,
          transitions: [{
            event: "longRest",
            operation: "set",
            value: reference("ownedDomainCount", { domain: "Sage" }),
          }],
        }],
        mechanics: [{
          id: "spend-tokens",
          kind: "state",
          stateId: "current-tokens",
          operation: "spend",
          amount: reference("actionInput", { inputId: "tokens" }),
        }],
        actions: [manualAction("spend-tokens", [
          { mechanicId: "spend-tokens", role: "cost" },
        ], {
          inputs: [input(
            "tokens",
            "Tokens",
            constant(1),
            reference("tracker", { trackerId: "current-tokens" }),
            1,
          )],
        })],
      }),
    },
    {
      cardId: "domain.sage.plant-dominion",
      featureId: "main",
      build: ({ usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("plant-dominion-use", "Plant Dominion", "longRest", "manual")],
        mechanics: [roll(manualAction, { difficulty: 18 })],
        actions: [rollAction(manualAction, "spellcast-roll")],
      }),
    },
    {
      cardId: "domain.sage.force-of-nature",
      featureId: "main",
      build: ({ constant, manualAction, toggleCondition }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "transformed",
          kind: "toggle",
          label: "Transformed",
          default: false,
        }],
        mechanics: [
          markStress(constant),
          { id: "transform", kind: "state", stateId: "transformed", operation: "set", value: true },
          spendHope(constant),
          {
            id: "damage-bonus",
            kind: "statModifier",
            stat: "damageRolls",
            operation: "add",
            value: constant(10),
            condition: toggleCondition("transformed"),
          },
          {
            id: "clear-armor-slot",
            kind: "resource",
            resource: "armorSlots",
            operation: "clear",
            amount: constant(1),
          },
        ],
        actions: [
          // The switch's activation: turning it on marks the Stress.
          manualAction("transform", [
            { mechanicId: "mark-stress", role: "cost" },
            { mechanicId: "transform", role: "effect" },
          ]),
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }], {
            condition: toggleCondition("transformed"),
          }),
          manualAction("clear-armor-slot", [{ mechanicId: "clear-armor-slot", role: "effect" }], {
            condition: toggleCondition("transformed"),
          }),
        ],
      }),
    },
    {
      cardId: "domain.sage.tempest",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          roll(manualAction, {}),
          roll(manualAction, {
            id: "blizzard-damage-roll",
            rollType: "damage",
            damageType: "magic",
            dice: { count: constant(2), die: 20, modifier: constant(8) },
          }),
          roll(manualAction, {
            id: "hurricane-damage-roll",
            rollType: "damage",
            damageType: "magic",
            dice: { count: constant(3), die: 10, modifier: constant(10) },
          }),
          roll(manualAction, {
            id: "sandstorm-damage-roll",
            rollType: "damage",
            damageType: "magic",
            dice: { count: constant(5), die: 6, modifier: constant(9) },
          }),
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          rollAction(manualAction, "blizzard-damage-roll"),
          rollAction(manualAction, "hurricane-damage-roll"),
          rollAction(manualAction, "sandstorm-damage-roll"),
        ],
      }),
    },
  ],
};
