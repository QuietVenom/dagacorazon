const spell = (manualAction, difficulty) => ({
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [{ id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", ...(difficulty === undefined ? {} : { difficulty }) }],
  actions: [manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }])],
});

const spendHope = (constant, manualAction) => ({
  mechanicalCoverage: "partial", states: [],
  mechanics: [{ id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) }],
  actions: [manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }])],
});

export const manifest = {
  key: "midnight",
  touchedStats: [],
  entries: [
    { cardId: "domain.midnight.pick-and-pull", featureId: "main", build: ({ manualFeature }) => manualFeature("Locks, traps, theft, and advantage are contextual table judgments handled by the shared roll controls.") },
    {
      cardId: "domain.midnight.rain-of-blades", featureId: "main",
      build: ({ constant, reference, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
          { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: reference("proficiency"), die: 8, modifier: constant(2) } },
        ],
        actions: [
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("damage-roll", [{ mechanicId: "damage-roll", role: "effect" }]),
        ],
      }),
    },
    {
      cardId: "domain.midnight.uncanny-disguise", featureId: "main",
      build: ({ constant, reference, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "disguise-tokens", kind: "tokens", label: "Disguise Tokens", minimum: 0, maximum: reference("spellcastTrait", { min: 1 }) }],
        mechanics: [
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          { id: "fill-tokens", kind: "state", stateId: "disguise-tokens", operation: "set", amount: reference("spellcastTrait", { min: 1 }) },
        ],
        actions: [manualAction("assume-disguise", [{ mechanicId: "mark-stress", role: "cost" }, { mechanicId: "fill-tokens", role: "effect" }])],
      }),
    },
    {
      cardId: "domain.midnight.midnight-spirit", featureId: "main",
      build: ({ constant, reference, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
          { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: reference("spellcastTrait", { min: 1 }), die: 6 } },
        ],
        actions: [
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("damage-roll", [{ mechanicId: "damage-roll", role: "effect" }]),
        ],
      }),
    },
    { cardId: "domain.midnight.shadowbind", featureId: "main", build: ({ manualAction }) => spell(manualAction) },
    {
      cardId: "domain.midnight.chokehold", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          // Dice added to another damage roll: a Feature Roll, which takes no bonus.
          { id: "extra-damage", kind: "roll", rollType: "feature", dice: { count: constant(2), die: 6 } },
        ],
        actions: [
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }]),
          manualAction("extra-damage", [{ mechanicId: "extra-damage", role: "effect" }]),
        ],
      }),
    },
    { cardId: "domain.midnight.veil-of-night", featureId: "main", build: ({ manualAction }) => spell(manualAction, 13) },
    {
      cardId: "domain.midnight.stealth-expertise", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "self-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          { id: "self-roll-with-hope", kind: "triggerMutation", operation: "swapDualityDice" },
          { id: "ally-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          { id: "ally-roll-with-hope", kind: "external", target: "ally", effect: "roll-with-hope-reminder" },
        ],
        actions: [
          {
            id: "self-roll-with-hope", trigger: { kind: "dualityRoll", timing: "resolved" }, selections: [],
            condition: { kind: "dualityOutcome", value: "fear" },
            steps: [{ mechanicId: "self-stress", role: "cost" }, { mechanicId: "self-roll-with-hope", role: "effect" }],
          },
          manualAction("ally-roll-with-hope", [{ mechanicId: "ally-stress", role: "cost" }, { mechanicId: "ally-roll-with-hope", role: "effect" }]),
        ],
      }),
    },
    {
      cardId: "domain.midnight.glyph-of-nightfall", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
        ],
      }),
    },
    {
      cardId: "domain.midnight.hush", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
        ],
      }),
    },
    {
      cardId: "domain.midnight.phantom-retreat", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "charged", kind: "toggle", label: "Phantom Retreat Charged", default: false, transitions: [{ event: "rest", operation: "clear" }] }],
        mechanics: [
          { id: "activation-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
          { id: "charge", kind: "state", stateId: "charged", operation: "set", value: true },
          { id: "return-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
          { id: "discharge", kind: "state", stateId: "charged", operation: "set", value: false },
        ],
        actions: [
          manualAction("activate-retreat", [{ mechanicId: "activation-hope", role: "cost" }, { mechanicId: "charge", role: "effect" }], { condition: { kind: "toggle", stateId: "charged", value: false } }),
          manualAction("return-to-retreat", [{ mechanicId: "return-hope", role: "cost" }, { mechanicId: "discharge", role: "effect" }], { condition: { kind: "toggle", stateId: "charged", value: true } }),
        ],
      }),
    },
    {
      cardId: "domain.midnight.dark-whispers", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
        ],
        actions: [
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }]),
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
        ],
      }),
    },
    { cardId: "domain.midnight.mass-disguise", featureId: "main", build: ({ constant, manualAction }) => ({
      mechanicalCoverage: "partial", states: [],
      mechanics: [{ id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) }],
      actions: [manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }])],
    }) },
    { cardId: "domain.midnight.vanishing-dodge", featureId: "main", build: ({ constant, manualAction }) => spendHope(constant, manualAction) },
    // Whether the character is in low light is a table judgment, so the switch
    // is the player's alone. While it is on, attack rolls arrive with advantage.
    { cardId: "domain.midnight.shadowhunter", featureId: "main", build: ({ constant, toggleCondition }) => ({
      mechanicalCoverage: "partial",
      states: [{ id: "in-shadow", kind: "toggle", label: "Low Light or Darkness", default: false }],
      mechanics: [
        { id: "evasion-bonus", kind: "statModifier", stat: "evasion", operation: "add", value: constant(1), condition: toggleCondition("in-shadow") },
        { id: "attack-advantage", kind: "statModifier", stat: "attackRollEdge", operation: "add", value: constant(1), condition: toggleCondition("in-shadow") },
      ],
      actions: [],
    }) },
    {
      cardId: "domain.midnight.spellcharge", featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "spellcharge-tokens", kind: "tokens", label: "Current Tokens", minimum: 0, maximum: reference("spellcastTrait", { min: 1 }) }],
        mechanics: [
          { id: "spend-tokens", kind: "state", stateId: "spellcharge-tokens", operation: "spend", amount: reference("actionInput", { inputId: "tokens" }) },
          { id: "extra-damage", kind: "roll", rollType: "feature", dice: { count: reference("actionInput", { inputId: "tokens" }), die: 6 } },
        ],
        actions: [manualAction("spend-tokens-and-roll", [
          { mechanicId: "spend-tokens", role: "cost" },
          { mechanicId: "extra-damage", role: "effect" },
        ], { inputs: [input("tokens", "Spend Tokens", constant(1), reference("tracker", { trackerId: "spellcharge-tokens" }), 1)] })],
      }),
    },
    {
      cardId: "domain.midnight.night-terror", featureId: "main",
      build: ({ constant, reference, usage, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [usage("night-terror-use", "Night Terror", "longRest", "manual")],
        mechanics: [{ id: "damage-roll", kind: "roll", rollType: "damage", dice: { count: reference("actionInput", { inputId: "fear" }), die: 6 } }],
        actions: [manualAction("damage-roll", [{ mechanicId: "damage-roll", role: "effect" }], {
          inputs: [input("fear", "Stolen Fear", constant(1), constant(12), 1)],
        })],
      }),
    },
    {
      cardId: "domain.midnight.twilight-toll", featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "twilight-tokens", kind: "tokens", label: "Current Tokens", minimum: 0, transitions: [{ event: "rest", operation: "clear" }] }],
        mechanics: [
          { id: "spend-tokens", kind: "state", stateId: "twilight-tokens", operation: "spend", amount: reference("actionInput", { inputId: "tokens" }) },
          { id: "extra-damage", kind: "roll", rollType: "feature", dice: { count: reference("actionInput", { inputId: "tokens" }), die: 12 } },
        ],
        actions: [manualAction("spend-tokens-and-roll", [
          { mechanicId: "spend-tokens", role: "cost" },
          { mechanicId: "extra-damage", role: "effect" },
        ], { inputs: [input("tokens", "Spend Tokens", constant(1), reference("tracker", { trackerId: "twilight-tokens" }), 1)] })],
      }),
    },
    {
      cardId: "domain.midnight.eclipse", featureId: "main",
      build: ({ usage, manualAction }) => {
        const base = spell(manualAction, 16);
        return { ...base, states: [usage("eclipse-use", "Eclipse", "longRest", "manual")] };
      },
    },
    {
      cardId: "domain.midnight.specter-of-the-dark", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "spectral", kind: "toggle", label: "Spectral", default: false }],
        mechanics: [
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          { id: "become-spectral", kind: "state", stateId: "spectral", operation: "set", value: true },
          { id: "physical-immunity", kind: "damageImmunity", damageType: "physical", condition: { kind: "toggle", stateId: "spectral", value: true } },
        ],
        actions: [manualAction("mark-stress-and-become-spectral", [
          { mechanicId: "mark-stress", role: "cost" },
          { mechanicId: "become-spectral", role: "effect" },
        ])],
      }),
    },
  ],
};
