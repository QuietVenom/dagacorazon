const spendHope = (constant, amount, id = "spend-hope") => ({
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

const usageOnlyAction = (manualAction, actionId, usageStateId) =>
  manualAction(actionId, [], { usageStateId });

export const manifest = {
  key: "valor",
  touchedStats: [{ stat: "armorScore", value: 1 }],
  entries: [
    {
      cardId: "domain.valor.bare-bones",
      featureId: "main",
      build: ({ constant, reference, sum, tierTable }) => ({
        mechanicalCoverage: "structured",
        states: [],
        mechanics: [
          {
            id: "armor-score",
            kind: "statModifier",
            stat: "armorScore",
            operation: "set",
            value: sum(constant(3), reference("trait", { trait: "strength" })),
            condition: { kind: "armorUnequipped" },
          },
          {
            id: "major-threshold",
            kind: "statModifier",
            stat: "majorThreshold",
            operation: "set",
            // Base thresholds: the Level is added, as to an armor's.
            value: sum(tierTable(9, 11, 13, 15), reference("level")),
            condition: { kind: "armorUnequipped" },
          },
          {
            id: "severe-threshold",
            kind: "statModifier",
            stat: "severeThreshold",
            operation: "set",
            value: sum(tierTable(19, 24, 31, 38), reference("level")),
            condition: { kind: "armorUnequipped" },
          },
        ],
        actions: [],
      }),
    },
    {
      cardId: "domain.valor.forceful-push",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [spendHope(constant, 1)],
        actions: [manualAction("spend-hope", [
          { mechanicId: "spend-hope", role: "cost" },
        ])],
      }),
    },
    {
      cardId: "domain.valor.i-am-your-shield",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [markStress(constant)],
        actions: [manualAction("mark-stress", [
          { mechanicId: "mark-stress", role: "cost" },
        ])],
      }),
    },
    {
      cardId: "domain.valor.body-basher",
      featureId: "main",
      // Strength on the damage of every equipped weapon whose own range is Melee.
      build: () => ({
        mechanicalCoverage: "structured",
        states: [],
        mechanics: [{ id: "melee-damage", kind: "weaponDamageBonus", scope: "allWeapons", withinRange: "Melee", highestTrait: ["strength"] }],
        actions: [],
      }),
    },
    {
      cardId: "domain.valor.bold-presence",
      featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("avoid-condition-use", "Avoid Condition", "rest", "onActivation")],
        mechanics: [spendHope(constant, 1)],
        actions: [
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
          usageOnlyAction(manualAction, "avoid-condition", "avoid-condition-use"),
        ],
      }),
    },
    {
      cardId: "domain.valor.critical-inspiration",
      featureId: "main",
      build: ({ usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("critical-inspiration-use", "Critical Inspiration", "rest", "onActivation")],
        mechanics: [],
        actions: [usageOnlyAction(
          manualAction,
          "use-critical-inspiration",
          "critical-inspiration-use",
        )],
      }),
    },
    {
      cardId: "domain.valor.lean-on-me",
      featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("lean-on-me-use", "Lean On Me", "longRest", "onActivation")],
        mechanics: [{
          id: "clear-stress",
          kind: "resource",
          resource: "stress",
          operation: "clear",
          amount: constant(2),
        }],
        actions: [manualAction("clear-stress", [
          { mechanicId: "clear-stress", role: "effect" },
        ], { usageStateId: "lean-on-me-use" })],
      }),
    },
    {
      cardId: "domain.valor.goad-them-on",
      featureId: "main",
      build: ({ manualFeature }) => manualFeature(
        "The Presence Roll belongs to the shared Trait controls, while target choice, attacks, advantage, Vulnerable, and movement are adversary or table state.",
      ),
    },
    {
      cardId: "domain.valor.support-tank",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [spendHope(constant, 2, "spend-two-hope")],
        actions: [manualAction("spend-two-hope", [
          { mechanicId: "spend-two-hope", role: "cost" },
        ])],
      }),
    },
    {
      cardId: "domain.valor.armorer",
      featureId: "main",
      build: ({ constant }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [{
          id: "armor-score",
          kind: "statModifier",
          stat: "armorScore",
          operation: "add",
          value: constant(1),
          condition: { kind: "armorEquipped" },
        }],
        actions: [],
      }),
    },
    {
      cardId: "domain.valor.rousing-strike",
      featureId: "main",
      build: ({ constant, usage }) => ({
        mechanicalCoverage: "partial",
        states: [usage("rousing-strike-use", "Rousing Strike", "rest", "onActivation")],
        mechanics: [
          {
            id: "clear-hit-point",
            kind: "resource",
            resource: "hp",
            operation: "clear",
            amount: constant(1),
          },
          {
            id: "feature-roll",
            kind: "roll",
            rollType: "feature",
            dice: { count: constant(1), die: 4 },
          },
        ],
        actions: [{
          id: "rousing-strike",
          trigger: { kind: "manual" },
          selections: [],
          steps: [],
          alternatives: [
            {
              id: "clear-hit-point",
              label: "Clear 1 Hit Point",
              steps: [{ mechanicId: "clear-hit-point", role: "effect" }],
            },
            {
              id: "feature-roll",
              label: "Roll 1d4",
              steps: [{ mechanicId: "feature-roll", role: "effect" }],
            },
          ],
          usageStateId: "rousing-strike-use",
        }],
      }),
    },
    {
      cardId: "domain.valor.inevitable",
      featureId: "main",
      build: ({ manualFeature }) => manualFeature(
        "The next-roll advantage is contextual guidance and changes no persistent player-owned state.",
      ),
    },
    {
      cardId: "domain.valor.rise-up",
      featureId: "main",
      build: ({ constant, reference, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          {
            id: "severe-threshold",
            kind: "statModifier",
            stat: "severeThreshold",
            operation: "add",
            value: reference("proficiency"),
          },
          {
            id: "clear-stress",
            kind: "resource",
            resource: "stress",
            operation: "clear",
            amount: constant(1),
          },
        ],
        actions: [manualAction("clear-stress", [
          { mechanicId: "clear-stress", role: "effect" },
        ])],
      }),
    },
    {
      cardId: "domain.valor.shrug-it-off",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          markStress(constant),
          {
            id: "feature-roll",
            kind: "roll",
            rollType: "feature",
            dice: { count: constant(1), die: 6 },
          },
        ],
        actions: [manualAction("mark-stress-and-roll", [
          { mechanicId: "mark-stress", role: "cost" },
          { mechanicId: "feature-roll", role: "effect" },
        ])],
      }),
    },
    {
      cardId: "domain.valor.full-surge",
      featureId: "main",
      build: ({ constant, usage, manualAction, toggleCondition }) => ({
        mechanicalCoverage: "structured",
        states: [
          {
            id: "full-surge-active",
            kind: "toggle",
            label: "Full Surge Active",
            default: false,
            transitions: [{ event: "rest", operation: "clear" }],
          },
          usage("full-surge-use", "Full Surge", "longRest", "onActivation"),
        ],
        mechanics: [
          markStress(constant, 3, "mark-three-stress"),
          {
            id: "activate-full-surge",
            kind: "state",
            stateId: "full-surge-active",
            operation: "set",
            value: true,
          },
          ...["agility", "strength", "finesse", "instinct", "presence", "knowledge"].map(
            (stat) => ({
              id: `${stat}-bonus`,
              kind: "statModifier",
              stat,
              operation: "add",
              value: constant(2),
              condition: toggleCondition("full-surge-active"),
            }),
          ),
        ],
        actions: [manualAction("activate-full-surge", [
          { mechanicId: "mark-three-stress", role: "cost" },
          { mechanicId: "activate-full-surge", role: "effect" },
        ], { usageStateId: "full-surge-use" })],
      }),
    },
    {
      cardId: "domain.valor.ground-pound",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          spendHope(constant, 2, "spend-two-hope"),
          { id: "attack-roll", kind: "roll", rollType: "attack", trait: "strength" },
          {
            id: "damage-roll",
            kind: "roll",
            rollType: "damage",
            damageType: "physical",
            dice: { count: constant(4), die: 10, modifier: constant(8) },
          },
        ],
        actions: [
          manualAction("spend-two-hope", [
            { mechanicId: "spend-two-hope", role: "cost" },
          ]),
          manualAction("attack-roll", [{ mechanicId: "attack-roll", role: "effect" }]),
          manualAction("damage-roll", [
            { mechanicId: "damage-roll", role: "effect" },
          ]),
        ],
      }),
    },
    {
      cardId: "domain.valor.hold-the-line",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "holding-the-line",
          kind: "toggle",
          label: "Holding The Line",
          default: false,
        }],
        mechanics: [
          spendHope(constant, 1),
          {
            id: "activate-hold",
            kind: "state",
            stateId: "holding-the-line",
            operation: "set",
            value: true,
          },
        ],
        actions: [manualAction("activate-hold-the-line", [
          { mechanicId: "spend-hope", role: "cost" },
          { mechanicId: "activate-hold", role: "effect" },
        ])],
      }),
    },
    {
      cardId: "domain.valor.lead-by-example",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [markStress(constant)],
        actions: [manualAction("mark-stress", [
          { mechanicId: "mark-stress", role: "cost" },
        ])],
      }),
    },
    {
      cardId: "domain.valor.unbreakable",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [{
          id: "feature-roll",
          kind: "roll",
          rollType: "feature",
          dice: { count: constant(1), die: 6 },
        }, {
          // "Then place this card in your vault": it does not depend on the roll.
          id: "vault-card",
          kind: "cardMove",
          destination: "vault",
        }],
        actions: [manualAction("feature-roll", [
          { mechanicId: "feature-roll", role: "effect" },
          { mechanicId: "vault-card", role: "effect" },
        ])],
      }),
    },
    {
      cardId: "domain.valor.unyielding-armor",
      featureId: "main",
      build: ({ reference, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [{
          id: "armor-check",
          kind: "roll",
          rollType: "feature",
          dice: { count: reference("proficiency"), die: 6 },
        }],
        actions: [manualAction("armor-check", [
          { mechanicId: "armor-check", role: "effect" },
        ])],
      }),
    },
  ],
};
