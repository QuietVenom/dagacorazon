const spellcast = (difficulty, id = "spellcast-roll") => ({
  id,
  kind: "roll",
  rollType: "spellcast",
  trait: "spellcast",
  ...(difficulty === undefined ? {} : { difficulty }),
});

const rollAction = (manualAction, id) =>
  manualAction(id, [{ mechanicId: id, role: "effect" }]);

const hope = (constant, amount, id = "spend-hope") => ({
  id,
  kind: "resource",
  resource: "hope",
  operation: "spend",
  amount: constant(amount),
});

const stress = (constant, amount = 1, id = "mark-stress") => ({
  id,
  kind: "resource",
  resource: "stress",
  operation: "mark",
  amount: constant(amount),
});

export const manifest = {
  key: "splendor",
  touchedStats: [{ stat: "severeThreshold", value: 3 }],
  entries: [
    {
      cardId: "domain.splendor.bolt-beacon",
      featureId: "main",
      build: ({ constant, reference, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          spellcast(),
          hope(constant, 1),
          {
            id: "damage-roll",
            kind: "roll",
            rollType: "damage",
            damageType: "magic",
            dice: {
              count: reference("proficiency"),
              die: 8,
              modifier: constant(2),
            },
          },
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
          rollAction(manualAction, "damage-roll"),
        ],
      }),
    },
    {
      cardId: "domain.splendor.mending-touch",
      featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("enhanced-use", "Enhanced Mending Touch", "longRest", "onActivation")],
        mechanics: [hope(constant, 2, "spend-two-hope")],
        actions: [
          manualAction("spend-two-hope", [{ mechanicId: "spend-two-hope", role: "cost" }]),
          manualAction("use-enhanced-mending", [], { usageStateId: "enhanced-use" }),
        ],
      }),
    },
    {
      cardId: "domain.splendor.reassurance",
      featureId: "main",
      build: ({ usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("reassurance-use", "Reassurance", "rest", "onActivation")],
        mechanics: [],
        actions: [manualAction("use-reassurance", [], {
          usageStateId: "reassurance-use",
        })],
      }),
    },
    {
      cardId: "domain.splendor.final-words",
      featureId: "main",
      build: ({ manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [spellcast(13)],
        actions: [rollAction(manualAction, "spellcast-roll")],
      }),
    },
    {
      cardId: "domain.splendor.healing-hands",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [spellcast(13), stress(constant)],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }]),
        ],
      }),
    },
    {
      cardId: "domain.splendor.second-wind",
      featureId: "main",
      build: ({ constant, usage }) => ({
        mechanicalCoverage: "partial",
        states: [usage("second-wind-use", "Second Wind", "rest", "onActivation")],
        mechanics: [
          { id: "clear-stress", kind: "resource", resource: "stress", operation: "clear", amount: constant(3) },
          { id: "clear-hit-point", kind: "resource", resource: "hp", operation: "clear", amount: constant(1) },
        ],
        actions: [{
          id: "second-wind",
          trigger: { kind: "manual" },
          selections: [],
          steps: [],
          alternatives: [
            {
              id: "clear-stress",
              label: "Clear 3 Stress",
              steps: [{ mechanicId: "clear-stress", role: "effect" }],
            },
            {
              id: "clear-hit-point",
              label: "Clear 1 Hit Point",
              steps: [{ mechanicId: "clear-hit-point", role: "effect" }],
            },
          ],
          usageStateId: "second-wind-use",
        }],
      }),
    },
    {
      cardId: "domain.splendor.voice-of-reason",
      featureId: "main",
      build: ({ constant }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [{
          id: "damage-proficiency-bonus",
          kind: "damageProficiencyModifier",
          operation: "add",
          value: constant(1),
          condition: { kind: "resourceAtCapacity", resource: "stress" },
        }],
        actions: [],
      }),
    },
    {
      cardId: "domain.splendor.divination",
      featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("divination-use", "Divination", "longRest", "onActivation")],
        mechanics: [hope(constant, 3, "spend-three-hope")],
        actions: [manualAction("use-divination", [
          { mechanicId: "spend-three-hope", role: "cost" },
        ], { usageStateId: "divination-use" })],
      }),
    },
    {
      cardId: "domain.splendor.life-ward",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "ward-active",
          kind: "toggle",
          label: "Ward Active",
          default: false,
          transitions: [{ event: "longRest", operation: "clear" }],
        }],
        mechanics: [
          hope(constant, 3, "spend-three-hope"),
          {
            id: "activate-ward",
            kind: "state",
            stateId: "ward-active",
            operation: "set",
            value: true,
          },
        ],
        actions: [manualAction("activate-life-ward", [
          { mechanicId: "spend-three-hope", role: "cost" },
          { mechanicId: "activate-ward", role: "effect" },
        ])],
      }),
    },
    {
      cardId: "domain.splendor.shape-material",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [hope(constant, 1)],
        actions: [manualAction("spend-hope", [
          { mechanicId: "spend-hope", role: "cost" },
        ])],
      }),
    },
    {
      cardId: "domain.splendor.smite",
      featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [
          {
            id: "charged",
            kind: "toggle",
            label: "Charged",
            default: false,
          },
          usage("smite-use", "Smite", "rest", "onActivation"),
        ],
        mechanics: [
          hope(constant, 3, "spend-three-hope"),
          {
            id: "charge-smite",
            kind: "state",
            stateId: "charged",
            operation: "set",
            value: true,
          },
        ],
        actions: [manualAction("charge-smite", [
          { mechanicId: "spend-three-hope", role: "cost" },
          { mechanicId: "charge-smite", role: "effect" },
        ], { usageStateId: "smite-use" })],
      }),
    },
    {
      cardId: "domain.splendor.restoration",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "restoration-tokens",
          kind: "tokens",
          label: "Restoration Tokens",
          minimum: 0,
          maximum: reference("spellcastTrait", { min: 1 }),
          transitions: [{
            event: "longRest",
            operation: "set",
            value: reference("spellcastTrait", { min: 1 }),
          }],
        }],
        mechanics: [{
          id: "spend-tokens",
          kind: "state",
          stateId: "restoration-tokens",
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
            reference("tracker", { trackerId: "restoration-tokens" }),
            1,
          )],
        })],
      }),
    },
    {
      cardId: "domain.splendor.zone-of-protection",
      featureId: "main",
      build: ({ usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [
          {
            id: "protection-die",
            kind: "stepDie",
            label: "Protection Die",
            die: 6,
            initialFace: 1,
          },
          usage("zone-use", "Zone of Protection", "longRest", "manual"),
        ],
        mechanics: [spellcast(16)],
        actions: [rollAction(manualAction, "spellcast-roll")],
      }),
    },
    {
      cardId: "domain.splendor.healing-strike",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [hope(constant, 2, "spend-two-hope")],
        actions: [manualAction("spend-two-hope", [
          { mechanicId: "spend-two-hope", role: "cost" },
        ])],
      }),
    },
    {
      cardId: "domain.splendor.shield-aura",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "shield-aura-active",
          kind: "toggle",
          label: "Shield Aura Active",
          default: false,
        }],
        mechanics: [
          stress(constant),
          {
            id: "activate-aura",
            kind: "state",
            stateId: "shield-aura-active",
            operation: "set",
            value: true,
          },
        ],
        actions: [manualAction("activate-shield-aura", [
          { mechanicId: "mark-stress", role: "cost" },
          { mechanicId: "activate-aura", role: "effect" },
        ])],
      }),
    },
    {
      cardId: "domain.splendor.stunning-sunlight",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          spellcast(),
          {
            id: "spend-hope",
            kind: "resource",
            resource: "hope",
            operation: "spend",
            amount: reference("actionInput", { inputId: "hope" }),
          },
          {
            id: "reaction-success-damage-roll",
            kind: "roll",
            rollType: "damage",
            damageType: "magic",
            dice: { count: constant(3), die: 20, modifier: constant(3) },
          },
          {
            id: "reaction-failure-damage-roll",
            kind: "roll",
            rollType: "damage",
            damageType: "magic",
            dice: { count: constant(4), die: 20, modifier: constant(5) },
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
          rollAction(manualAction, "reaction-success-damage-roll"),
          rollAction(manualAction, "reaction-failure-damage-roll"),
        ],
      }),
    },
    {
      cardId: "domain.splendor.overwhelming-aura",
      featureId: "main",
      build: ({ constant, reference, manualAction, toggleCondition }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "aura-active",
          kind: "toggle",
          label: "Aura Active",
          default: false,
          transitions: [{ event: "longRest", operation: "clear" }],
        }],
        mechanics: [
          spellcast(15),
          hope(constant, 2, "spend-two-hope"),
          {
            id: "activate-aura",
            kind: "state",
            stateId: "aura-active",
            operation: "set",
            value: true,
          },
          {
            id: "presence",
            kind: "statModifier",
            stat: "presence",
            operation: "set",
            value: reference("spellcastTrait"),
            condition: toggleCondition("aura-active"),
          },
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          manualAction("activate-aura", [
            { mechanicId: "spend-two-hope", role: "cost" },
            { mechanicId: "activate-aura", role: "effect" },
          ]),
        ],
      }),
    },
    {
      cardId: "domain.splendor.salvation-beam",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          spellcast(16),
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
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }], {
            inputs: [input(
              "stress",
              "Stress",
              constant(1),
              reference("resource", {
                resource: "stress",
                resourceValue: "remainingCapacity",
              }),
              1,
            )],
          }),
        ],
      }),
    },
    {
      cardId: "domain.splendor.invigoration",
      featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          {
            id: "spend-hope",
            kind: "resource",
            resource: "hope",
            operation: "spend",
            amount: reference("actionInput", { inputId: "hope" }),
          },
          {
            id: "feature-roll",
            kind: "roll",
            rollType: "feature",
            dice: {
              count: reference("actionInput", { inputId: "hope" }),
              die: 6,
            },
          },
        ],
        actions: [manualAction("spend-hope-and-roll", [
          { mechanicId: "spend-hope", role: "cost" },
          { mechanicId: "feature-roll", role: "effect" },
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
      cardId: "domain.splendor.resurrection",
      featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [],
        mechanics: [
          spellcast(20),
          {
            id: "feature-roll",
            kind: "roll",
            rollType: "feature",
            dice: { count: constant(1), die: 6 },
          },
        ],
        actions: [
          rollAction(manualAction, "spellcast-roll"),
          rollAction(manualAction, "feature-roll"),
        ],
      }),
    },
  ],
};
