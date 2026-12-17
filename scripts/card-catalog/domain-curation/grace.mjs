const spell = (manualAction, difficulty) => ({
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [{ id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", ...(difficulty === undefined ? {} : { difficulty }) }],
  actions: [manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }])],
});

const resource = (constant, manualAction, resourceName, operation, amount, id) => ({
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [{ id, kind: "resource", resource: resourceName, operation, amount: constant(amount) }],
  actions: [manualAction(id, [{ mechanicId: id, role: operation === "gain" || operation === "clear" ? "effect" : "cost" }])],
});

export const manifest = {
  key: "grace",
  touchedStats: [],
  cardPolicies: [
    { cardId: "domain.grace.master-of-the-craft", loadoutPolicy: { vaultPermanent: true, vaultable: true } },
    { cardId: "domain.grace.notorious", loadoutPolicy: { countsTowardLimit: false, vaultable: false, presentation: "features" } },
  ],
  entries: [
    // "Spend a Hope to gain advantage on a roll to deceive": the press sets it.
    { cardId: "domain.grace.deft-deceiver", featureId: "main", build: ({ constant, manualAction }) => ({
      mechanicalCoverage: "partial",
      states: [],
      mechanics: [
        { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
        { id: "advantage", kind: "rollEdge", edge: "advantage" },
      ],
      actions: [manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }, { mechanicId: "advantage", role: "effect" }])],
    }) },
    {
      cardId: "domain.grace.enrapture", featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("enrapture-use", "Enrapture Stress", "rest", "onActivation")],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }], { usageStateId: "enrapture-use" }),
        ],
      }),
    },
    {
      cardId: "domain.grace.inspirational-words", featureId: "main",
      build: ({ reference }) => ({
        mechanicalCoverage: "partial",
        states: [{
          id: "inspiration-tokens", kind: "tokens", label: "Inspirational Words Tokens",
          minimum: 0, maximum: reference("trait", { trait: "presence", min: 0 }),
          transitions: [{ event: "longRest", operation: "set", value: reference("trait", { trait: "presence", min: 0 }) }],
        }],
        mechanics: [], actions: [],
      }),
    },
    { cardId: "domain.grace.tell-no-lies", featureId: "main", build: ({ manualAction }) => spell(manualAction) },
    {
      cardId: "domain.grace.troublemaker", featureId: "main",
      build: ({ reference, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("troublemaker-use", "Troublemaker", "rest", "manual")],
        mechanics: [{ id: "feature-roll", kind: "roll", rollType: "feature", summary: "highest", dice: { count: reference("proficiency"), die: 4 } }],
        actions: [manualAction("feature-roll", [{ mechanicId: "feature-roll", role: "effect" }])],
      }),
    },
    {
      cardId: "domain.grace.hypnotic-shimmer", featureId: "main",
      build: ({ usage, manualAction }) => {
        const base = spell(manualAction);
        return { ...base, states: [usage("hypnotic-shimmer-use", "Hypnotic Shimmer", "rest", "manual")] };
      },
    },
    {
      cardId: "domain.grace.invisibility", featureId: "main",
      build: ({ constant, reference, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "invisibility-tokens", kind: "tokens", label: "Invisibility Tokens", minimum: 0, maximum: reference("spellcastTrait", { min: 1 }) }],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 10 },
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          { id: "fill-tokens", kind: "state", stateId: "invisibility-tokens", operation: "set", amount: reference("spellcastTrait", { min: 1 }) },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("confirm-invisibility", [{ mechanicId: "mark-stress", role: "cost" }, { mechanicId: "fill-tokens", role: "effect" }]),
        ],
      }),
    },
    { cardId: "domain.grace.soothing-speech", featureId: "main", build: ({ constant, manualAction }) => resource(constant, manualAction, "hp", "clear", 2, "clear-hit-points") },
    { cardId: "domain.grace.through-your-eyes", featureId: "main", build: ({ manualFeature }) => manualFeature("Remote senses, targets, distance, and spell duration are narrative table facts.") },
    {
      cardId: "domain.grace.thought-delver", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
        ],
        actions: [
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
        ],
      }),
    },
    { cardId: "domain.grace.words-of-discord", featureId: "main", build: ({ manualAction }) => spell(manualAction, 13) },
    {
      cardId: "domain.grace.never-upstaged", featureId: "main",
      build: ({ constant, reference, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        // No cap: the SRD states none.
        states: [{ id: "current-tokens", kind: "tokens", label: "Current Tokens", minimum: 0 }],
        mechanics: [
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          { id: "add-tokens", kind: "state", stateId: "current-tokens", operation: "increment", amount: reference("actionInput", { inputId: "hit-points" }) },
          // +5 per token on every Damage Roll while there are tokens. The
          // player clears them after the attack: the Sheet does not know it hit.
          { id: "damage-bonus", kind: "statModifier", stat: "damageRolls", operation: "add", value: reference("tracker", { trackerId: "current-tokens", multiplier: 5 }) },
        ],
        actions: [
          manualAction("mark-stress-and-add-tokens", [
            { mechanicId: "mark-stress", role: "cost" },
            { mechanicId: "add-tokens", role: "effect" },
          ], { inputs: [input("hit-points", "Hit Points Marked", constant(1), constant(12), 1)] }),
        ],
      }),
    },
    {
      cardId: "domain.grace.share-the-burden", featureId: "main",
      build: ({ reference, usage, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [usage("share-burden-use", "Share The Burden", "rest", "onActivation")],
        mechanics: [
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: reference("actionInput", { inputId: "stress" }) },
          { id: "gain-hope", kind: "resource", resource: "hope", operation: "gain", amount: reference("actionInput", { inputId: "stress" }) },
        ],
        actions: [manualAction("transfer-stress", [
          { mechanicId: "mark-stress", role: "cost" },
          { mechanicId: "gain-hope", role: "effect" },
        ], {
          usageStateId: "share-burden-use",
          inputs: [input("stress", "Stress Transferred", { kind: "constant", value: 1 }, reference("resource", { resource: "stress", resourceValue: "remainingCapacity" }), 1)],
        })],
      }),
    },
    {
      cardId: "domain.grace.endless-charisma", featureId: "main",
      build: ({ constant }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
          { id: "reroll-die", kind: "rollTransform", operation: "rerollSelected", rollType: "duality" },
        ],
        actions: [{
          id: "spend-hope-and-reroll",
          trigger: { kind: "dualityRoll", timing: "resolved" },
          selections: [],
          steps: [{ mechanicId: "spend-hope", role: "cost" }, { mechanicId: "reroll-die", role: "effect" }],
        }],
      }),
    },
    { cardId: "domain.grace.astral-projection", featureId: "main", build: ({ constant, usage, manualAction }) => ({
      ...resource(constant, manualAction, "stress", "mark", 1, "mark-stress"),
      states: [usage("astral-projection-use", "Astral Projection", "longRest", "onActivation")],
      actions: [manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }], { usageStateId: "astral-projection-use" })],
    }) },
    {
      cardId: "domain.grace.mass-enrapture", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }]),
        ],
      }),
    },
    {
      cardId: "domain.grace.copycat", featureId: "main",
      build: ({ constant, reference, usage, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [usage("copycat-use", "Copycat", "longRest", "onActivation"), { id: "copied-feature", kind: "textNote", label: "Copied Card or Feature", maximumLength: 120, default: "", transitions: [{ event: "rest", operation: "clear" }] }],
        mechanics: [{ id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: reference("actionInput", { inputId: "level", multiplier: 0.5, round: "ceil" }) }],
        actions: [manualAction("copy-feature", [{ mechanicId: "spend-hope", role: "cost" }], {
          usageStateId: "copycat-use",
          inputs: [input("level", "Copied Card Level", constant(1), constant(8), 1)],
        })],
      }),
    },
    { cardId: "domain.grace.master-of-the-craft", featureId: "main", build: () => ({
      mechanicalCoverage: "structured",
      // One Experience at +3 or two at +2; the Sheet derives the bonus from the chosen IDs.
      states: [{ id: "experience-bonus", kind: "experienceBonus", label: "Permanent Experience Bonus", tiers: [{ count: 1, bonus: 3 }, { count: 2, bonus: 2 }] }],
      mechanics: [], actions: [],
    }) },
    { cardId: "domain.grace.encore", featureId: "main", build: ({ manualAction }) => spell(manualAction) },
    { cardId: "domain.grace.notorious", featureId: "main", build: ({ constant, manualAction }) => resource(constant, manualAction, "stress", "mark", 1, "mark-stress") },
  ],
};
