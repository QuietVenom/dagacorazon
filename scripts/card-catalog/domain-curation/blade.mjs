const entry = (slug, build) => ({ cardId: `domain.blade.${slug}`, featureId: "main", build });
const steps = (...ids) => ids.map(([mechanicId, role = "effect"]) => ({ mechanicId, role }));
const resourceEntry = (slug, resource, operation, amount, actionId = slug) => entry(slug, ({ constant, manualAction }) => ({
  mechanicalCoverage: "partial", states: [], mechanics: [{ id: `${resource}-${operation}`, kind: "resource", resource, operation, amount: constant(amount) }], actions: [manualAction(actionId, steps([`${resource}-${operation}`, "cost"]))],
}));

export const manifest = {
  key: "blade",
  touchedStats: [{ stat: "attackRolls", value: 2 }, { stat: "severeThreshold", value: 4 }],
  cardPolicies: [{ cardId: "domain.blade.vitality", loadoutPolicy: { vaultPermanent: true } }],
  entries: [
    resourceEntry("get-back-up", "stress", "mark", 1),
    entry("not-good-enough", () => ({ mechanicalCoverage: "structured", states: [], mechanics: [{ id: "reroll-ones-twos", kind: "rollTransform", operation: "rerollSelected", rollType: "damage", eligibleFaces: [1, 2] }], actions: [{ id: "reroll-ones-twos", trigger: { kind: "roll", rollType: "damage", timing: "resolved" }, selections: [], steps: steps(["reroll-ones-twos"] ) }] })),
    resourceEntry("whirlwind", "hope", "spend", 1),
    entry("a-soldiers-bond", ({ constant, usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("bond-use", "A Soldier's Bond", "longRest", "onActivation")], mechanics: [{ id: "gain-hope", kind: "resource", resource: "hope", operation: "gain", amount: constant(3) }, { id: "ally-guidance", kind: "external", target: "ally", effect: "allies-gain-hope" }], actions: [manualAction("use-bond", steps(["gain-hope"], ["ally-guidance"]), { usageStateId: "bond-use" })] })),
    // "Mark a Stress to gain advantage on an attack": the press sets it.
    entry("reckless", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "stress-mark", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
      { id: "advantage", kind: "rollEdge", edge: "advantage" },
    ], actions: [manualAction("reckless", steps(["stress-mark", "cost"], ["advantage"]))] })),
    entry("scramble", ({ usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("scramble-use", "Scramble", "rest", "onActivation")], mechanics: [], actions: [manualAction("scramble", [], { usageStateId: "scramble-use" })] })),
    resourceEntry("versatile-fighter", "stress", "mark", 1),
    entry("deadly-focus", ({ constant, usage, toggleCondition, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("focus-use", "Deadly Focus", "rest", "onActivation"), { id: "focused", kind: "toggle", label: "Focused target reminder", default: false, transitions: [{ event: "rest", operation: "clear" }] }], mechanics: [{ id: "focus", kind: "state", stateId: "focused", operation: "set", value: true },
      // The +1 to Proficiency lasts while the focus does: the player's own switch.
      { id: "proficiency-bonus", kind: "statModifier", stat: "proficiency", operation: "add", value: constant(1), condition: toggleCondition("focused") }], actions: [manualAction("focus-target", steps(["focus"]), { usageStateId: "focus-use" })] })),
    entry("fortified-armor", ({ constant }) => ({ mechanicalCoverage: "structured", states: [], mechanics: [
      { id: "major-threshold", kind: "statModifier", stat: "majorThreshold", operation: "add", value: constant(2), condition: { kind: "armorEquipped" } },
      { id: "severe-threshold", kind: "statModifier", stat: "severeThreshold", operation: "add", value: constant(2), condition: { kind: "armorEquipped" } },
    ], actions: [] })),
    entry("champions-edge", ({ constant }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
      { id: "clear-hp", kind: "resource", resource: "hp", operation: "clear", amount: constant(1) },
      { id: "clear-armor", kind: "resource", resource: "armorSlots", operation: "clear", amount: constant(1) },
      { id: "target-guidance", kind: "external", target: "gm", effect: "target-marks-hit-point" },
    ], actions: [{ id: "champions-edge", trigger: { kind: "dualityRoll", timing: "resolved" }, condition: { kind: "dualityOutcome", value: "critical" }, selections: [], steps: steps(["hope-cost", "cost"]), alternativeChoice: "several", alternatives: [
      { id: "clear-hp", label: "Clear 1 Hit Point", steps: steps(["clear-hp"]) },
      { id: "clear-armor", label: "Clear 1 Armor Slot", steps: steps(["clear-armor"]) },
      { id: "target", label: "Target marks 1 Hit Point", steps: steps(["target-guidance"]) },
    ] }] })),
    entry("vitality", ({ constant }) => ({
      mechanicalCoverage: "structured",
      states: [{ id: "benefits", kind: "multiSelect", label: "Permanent Benefits", options: ["stress-slot", "hit-point-slot", "damage-thresholds"], exact: 2 }],
      mechanics: [
        { id: "stress-slot", kind: "statModifier", stat: "maxStress", operation: "add", value: constant(1), scope: "owned", condition: { kind: "selectionIncludes", stateId: "benefits", optionId: "stress-slot" } },
        { id: "hit-point-slot", kind: "statModifier", stat: "maxHp", operation: "add", value: constant(1), scope: "owned", condition: { kind: "selectionIncludes", stateId: "benefits", optionId: "hit-point-slot" } },
        { id: "major-threshold", kind: "statModifier", stat: "majorThreshold", operation: "add", value: constant(2), scope: "owned", condition: { kind: "selectionIncludes", stateId: "benefits", optionId: "damage-thresholds" } },
        { id: "severe-threshold", kind: "statModifier", stat: "severeThreshold", operation: "add", value: constant(2), scope: "owned", condition: { kind: "selectionIncludes", stateId: "benefits", optionId: "damage-thresholds" } },
      ], actions: [],
    })),
    entry("battle-hardened", ({ constant, usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("battle-hardened-use", "Battle-Hardened", "longRest", "onActivation")], mechanics: [
      { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
      { id: "clear-hp", kind: "resource", resource: "hp", operation: "clear", amount: constant(1) },
    ], actions: [manualAction("battle-hardened", steps(["hope-cost", "cost"], ["clear-hp"]), { usageStateId: "battle-hardened-use" })] })),
    resourceEntry("rage-up", "stress", "mark", 1),
    resourceEntry("glancing-blow", "stress", "mark", 1),
    entry("battle-cry", ({ usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("battle-cry-use", "Battle Cry", "longRest", "onActivation")], mechanics: [{ id: "ally-guidance", kind: "external", target: "ally", effect: "battle-cry-benefits" }], actions: [manualAction("battle-cry", steps(["ally-guidance"]), { usageStateId: "battle-cry-use" })] })),
    entry("frenzy", ({ constant, usage, toggleCondition, manualAction }) => ({
      mechanicalCoverage: "partial",
      states: [
        { id: "frenzied", kind: "toggle", label: "Frenzied", default: false, transitions: [{ event: "longRest", operation: "clear" }] },
        usage("frenzy-use", "Frenzy", "longRest", "onActivation"),
      ],
      mechanics: [
        { id: "activate", kind: "state", stateId: "frenzied", operation: "set", value: true },
        { id: "damage-bonus", kind: "statModifier", stat: "damageRolls", operation: "add", value: constant(10), condition: toggleCondition("frenzied") },
        { id: "severe-threshold", kind: "statModifier", stat: "severeThreshold", operation: "add", value: constant(8), condition: toggleCondition("frenzied") },
        { id: "armor-restriction", kind: "resourceRestriction", resource: "armorSlots", operation: "mark", condition: toggleCondition("frenzied") },
      ],
      actions: [manualAction("enter-frenzy", steps(["activate"]), { usageStateId: "frenzy-use" })],
    })),
    entry("gore-and-glory", ({ constant }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "gain-hope", kind: "resource", resource: "hope", operation: "gain", amount: constant(1) },
      { id: "clear-stress", kind: "resource", resource: "stress", operation: "clear", amount: constant(1) },
    ], actions: [{ id: "gore-and-glory", trigger: { kind: "manual" }, selections: [], steps: [], alternatives: [{ id: "hope", label: "Gain 1 Hope", steps: steps(["gain-hope"]) }, { id: "stress", label: "Clear 1 Stress", steps: steps(["clear-stress"]) }] }] })),
    entry("reapers-strike", ({ constant, usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("reapers-strike-use", "Reaper's Strike", "longRest", "onActivation")], mechanics: [
      { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
      { id: "gm-guidance", kind: "external", target: "gm", effect: "reapers-strike-resolution" },
    ], actions: [manualAction("reapers-strike", steps(["hope-cost", "cost"], ["gm-guidance"]), { usageStateId: "reapers-strike-use" })] })),
    resourceEntry("battle-monster", "stress", "mark", 4),
    resourceEntry("onslaught", "stress", "mark", 1),
  ],
};
