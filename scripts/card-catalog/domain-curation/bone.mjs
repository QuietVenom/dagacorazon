const entry = (slug, build) => ({ cardId: `domain.bone.${slug}`, featureId: "main", build });
const steps = (...ids) => ids.map(([mechanicId, role = "effect"]) => ({ mechanicId, role }));
const resourceEntry = (slug, resource, operation, amount, actionId = slug) => entry(slug, ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [{ id: `${resource}-${operation}`, kind: "resource", resource, operation, amount: constant(amount) }], actions: [manualAction(actionId, steps([`${resource}-${operation}`, "cost"]))] }));

export const manifest = {
  key: "bone",
  touchedStats: [{ stat: "agility", value: 1 }],
  entries: [
    entry("deft-maneuvers", ({ constant, usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("deft-use", "Deft Maneuvers", "rest", "onActivation")], mechanics: [{ id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) }], actions: [manualAction("deft-maneuvers", steps(["mark-stress", "cost"]), { usageStateId: "deft-use" })] })),
    entry("i-see-it-coming", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
      { id: "feature-roll", kind: "roll", rollType: "feature", dice: { count: constant(1), die: 4 } },
    ], actions: [manualAction("i-see-it-coming", steps(["mark-stress", "cost"], ["feature-roll"]))] })),
    entry("untouchable", ({ reference }) => ({ mechanicalCoverage: "structured", activation: { kind: "equipped" }, states: [], mechanics: [{ id: "evasion-bonus", kind: "statModifier", stat: "evasion", operation: "add", value: reference("trait", { trait: "agility", multiplier: 0.5, round: "ceil" }) }], actions: [] })),
    resourceEntry("ferocity", "hope", "spend", 2),
    entry("strategic-approach", ({ constant, reference, manualAction }) => ({ mechanicalCoverage: "partial", states: [{ id: "strategy-tokens", kind: "tokens", label: "Strategy Tokens", minimum: 0, maximum: reference("trait", { trait: "knowledge", min: 1 }), transitions: [{ event: "longRest", operation: "set", value: reference("trait", { trait: "knowledge", min: 1 }) }] }], mechanics: [
      { id: "spend-token", kind: "state", stateId: "strategy-tokens", operation: "spend", amount: constant(1) },
      { id: "advantage", kind: "rollEdge", edge: "advantage" },
      { id: "ally-guidance", kind: "external", target: "ally", effect: "ally-clears-stress" },
      { id: "damage-guidance", kind: "external", target: "table", effect: "add-d8-to-damage" },
    ], actions: [{
      // One token, one of the three options; only the attack changes a roll.
      ...manualAction("spend-strategy-token", steps(["spend-token", "cost"])),
      alternatives: [
        { id: "advantage", label: "Attack with Advantage", steps: steps(["advantage"]) },
        { id: "clear-stress", label: "Clear a Stress on an Ally", steps: steps(["ally-guidance"]) },
        { id: "damage", label: "Add a d8 to the Damage", steps: steps(["damage-guidance"]) },
      ],
    }] })),
    entry("brace", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
      { id: "mark-armor", kind: "resource", resource: "armorSlots", operation: "mark", amount: constant(1) },
    ], actions: [manualAction("brace", steps(["mark-stress", "cost"], ["mark-armor", "cost"]))] })),
    entry("tactician", ({ manualFeature }) => manualFeature("Help an Ally Experiences and Tag Team d20 Hope Dice use the shared multiplayer and generic dice procedures; the card owns no persistent state.")),
    // Advantage on the attack; the d10 added to the damage stays in the text.
    entry("boost", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "stress-mark", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
      { id: "advantage", kind: "rollEdge", edge: "advantage" },
    ], actions: [manualAction("boost", steps(["stress-mark", "cost"], ["advantage"]))] })),
    entry("redirect", ({ constant, reference, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "feature-roll", kind: "roll", rollType: "feature", dice: { count: reference("proficiency"), die: 6 } },
      { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    ], actions: [manualAction("feature-roll", steps(["feature-roll"])), manualAction("mark-stress", steps(["mark-stress", "cost"]))] })),
    entry("know-thy-enemy", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
      { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    ], actions: [manualAction("spend-hope", steps(["hope-cost", "cost"])), manualAction("mark-stress", steps(["mark-stress", "cost"]))] })),
    entry("signature-move", ({ constant, usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("signature-use", "Signature Move", "rest", "onActivation")], mechanics: [
      // "On a success, clear a Stress": the player confirms it with the button.
      { id: "clear-stress", kind: "resource", resource: "stress", operation: "clear", amount: constant(1) },
    ], actions: [manualAction("signature-move", [], { usageStateId: "signature-use" }), manualAction("clear-stress", steps(["clear-stress"]))] })),
    resourceEntry("rapid-riposte", "stress", "mark", 1),
    resourceEntry("recovery", "hope", "spend", 1),
    // The higher of Finesse and Agility on the damage of every equipped weapon.
    entry("cruel-precision", () => ({ mechanicalCoverage: "structured", states: [], mechanics: [{ id: "weapon-damage", kind: "weaponDamageBonus", scope: "allWeapons", highestTrait: ["finesse", "agility"] }], actions: [] })),
    resourceEntry("breaking-blow", "stress", "mark", 1),
    resourceEntry("wrangle", "hope", "spend", 1),
    entry("on-the-brink", ({ manualFeature }) => manualFeature("Suppressing Minor damage belongs to the future authoritative damage-resolution surface; this card currently preserves the complete rule text.")),
    entry("splintering-strike", ({ constant, usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("splintering-use", "Splintering Strike", "longRest", "onActivation")], mechanics: [{ id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) }], // The Hope is paid at every use; only the damage split is once per long
    // rest, and the player marks that with the use's own box.
    actions: [manualAction("splintering-strike", steps(["hope-cost", "cost"]))] })),
    resourceEntry("deathrun", "hope", "spend", 3),
    entry("swift-step", ({ constant }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "clear-stress", kind: "resource", resource: "stress", operation: "clear", amount: constant(1) },
      { id: "gain-hope", kind: "resource", resource: "hope", operation: "gain", amount: constant(1) },
    ], actions: [{ id: "swift-step", trigger: { kind: "attack", timing: "failed" }, selections: [], steps: [], alternatives: [
      { id: "clear-stress", label: "Clear 1 Stress", condition: { kind: "characterResource", resource: "stress", operator: "gte", value: 1 }, steps: steps(["clear-stress"]) },
      { id: "gain-hope", label: "Gain 1 Hope", condition: { kind: "characterResource", resource: "stress", operator: "eq", value: 0 }, steps: steps(["gain-hope"]) },
    ] }] })),
  ],
};
