const cardId = (slug) => `domain.arcana.${slug}`;
const entry = (slug, build) => ({ cardId: cardId(slug), featureId: "main", build });
const steps = (...ids) => ids.map(([mechanicId, role = "effect"]) => ({ mechanicId, role }));

export const manifest = {
  key: "arcana",
  touchedStats: [{ stat: "spellcastRolls", value: 1 }],
  entries: [
    entry("rune-ward", ({ constant, manualAction }) => ({
      mechanicalCoverage: "partial",
      states: [{ id: "charged", kind: "toggle", label: "Charged", default: true, transitions: [{ event: "rest", operation: "clear" }] }],
      mechanics: [
        { id: "charge", kind: "state", stateId: "charged", operation: "set", value: true },
        { id: "ward-roll", kind: "roll", rollType: "feature", dice: { count: constant(1), die: 8 } },
        // The ward's holder pays; the player presses it when they hold it.
        { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
      ],
      actions: [manualAction("charge", steps(["charge"])), manualAction("spend-hope", steps(["spend-hope", "cost"])), manualAction("ward-roll", steps(["ward-roll"]))],
    })),
    entry("unleash-chaos", ({ constant, reference, manualAction, input }) => ({
      mechanicalCoverage: "partial",
      states: [{ id: "chaos-tokens", kind: "tokens", label: "Chaos Tokens", minimum: 0, maximum: reference("spellcastTrait", { min: 0 }), transitions: [{ event: "sessionStart", operation: "set", value: reference("spellcastTrait", { min: 0 }) }, { event: "sessionEnd", operation: "clear" }] }],
      mechanics: [
        { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
        { id: "spend-tokens", kind: "state", stateId: "chaos-tokens", operation: "spend", amount: reference("actionInput", { inputId: "tokens" }) },
        { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: reference("actionInput", { inputId: "tokens" }), die: 10 } },
        { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
        { id: "refill", kind: "state", stateId: "chaos-tokens", operation: "set", amount: reference("spellcastTrait", { min: 0 }) },
      ],
      actions: [
        manualAction("spellcast-roll", steps(["spellcast-roll"])),
        manualAction("spend-chaos", steps(["spend-tokens", "cost"], ["damage-roll"]), { inputs: [input("tokens", "Tokens", constant(1), reference("tracker", { trackerId: "chaos-tokens" }), 1)] }),
        manualAction("refill-chaos", steps(["mark-stress", "cost"], ["refill"])),
      ],
    })),
    entry("wall-walk", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [{ id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) }], actions: [manualAction("wall-walk", steps(["hope-cost", "cost"]))] })),
    entry("cinder-grasp", ({ constant, manualAction }) => ({
      mechanicalCoverage: "partial", states: [], mechanics: [
        { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
        { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: constant(1), die: 20, modifier: constant(3) } },
      ], actions: [manualAction("spellcast-roll", steps(["spellcast-roll"])), manualAction("damage-roll", steps(["damage-roll"]))],
    })),
    entry("floating-eye", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [{ id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) }], actions: [manualAction("create-floating-eye", steps(["hope-cost", "cost"]))] })),
    entry("counterspell", ({ manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [{ id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" }], actions: [manualAction("spellcast-roll", steps(["spellcast-roll"]))] })),
    entry("flight", ({ constant, reference, manualAction }) => ({
      mechanicalCoverage: "partial",
      states: [{ id: "flight-tokens", kind: "tokens", label: "Flight Tokens", minimum: 0, maximum: reference("trait", { trait: "agility", min: 1 }) }],
      mechanics: [
        { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 15 },
        { id: "fill-tokens", kind: "state", stateId: "flight-tokens", operation: "set", amount: reference("trait", { trait: "agility", min: 1 }) },
        { id: "spend-token", kind: "state", stateId: "flight-tokens", operation: "spend", amount: constant(1) },
      ],
      actions: [manualAction("spellcast-roll", steps(["spellcast-roll"])), manualAction("confirm-flight", steps(["fill-tokens"])), manualAction("spend-flight-token", steps(["spend-token"]))],
    })),
    entry("blink-out", ({ constant, reference, manualAction, input }) => ({
      mechanicalCoverage: "partial", states: [], mechanics: [
        { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 12 },
        { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: reference("actionInput", { inputId: "hope" }) },
      ], actions: [manualAction("spellcast-roll", steps(["spellcast-roll"])), manualAction("blink-out", steps(["hope-cost", "cost"]), { inputs: [input("hope", "Hope", constant(1), constant(6), 1)] })],
    })),
    entry("preservation-blast", ({ constant, reference, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
      { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: reference("spellcastTrait", { min: 1 }), die: 8, modifier: constant(3) } },
    ], actions: [manualAction("spellcast-roll", steps(["spellcast-roll"])), manualAction("damage-roll", steps(["damage-roll"]))] })),
    entry("chain-lightning", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(2) },
      { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
      { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: constant(2), die: 8, modifier: constant(4) } },
    ], actions: [manualAction("cast-chain-lightning", steps(["mark-stress", "cost"], ["spellcast-roll"])), manualAction("damage-roll", steps(["damage-roll"]))] })),
    entry("premonition", ({ usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("premonition-use", "Premonition", "longRest", "onActivation")], mechanics: [], actions: [manualAction("use-premonition", [], { usageStateId: "premonition-use" })] })),
    entry("rift-walker", ({ manualAction }) => ({ mechanicalCoverage: "partial", states: [{ id: "rift", kind: "mode", label: "Rift", options: ["none", "marked", "rift-open"], default: "none" }], mechanics: [
      { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 15 },
      { id: "mark-location", kind: "state", stateId: "rift", operation: "set", value: "marked" },
      { id: "open-rift", kind: "state", stateId: "rift", operation: "set", value: "rift-open" },
      { id: "close-rift", kind: "state", stateId: "rift", operation: "set", value: "none" },
    ], actions: [manualAction("spellcast-roll", steps(["spellcast-roll"])), manualAction("mark-location", steps(["mark-location"])), manualAction("open-rift", steps(["open-rift"])), manualAction("close-rift", steps(["close-rift"]))] })),
    entry("telekinesis", ({ manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [{ id: "movement-spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" }, { id: "throw-spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" }, { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "physical", dice: { count: { kind: "reference", source: "proficiency" }, die: 12, modifier: { kind: "constant", value: 4 } } }], actions: [manualAction("move-object", steps(["movement-spellcast-roll"])), manualAction("throw-object", steps(["throw-spellcast-roll"])), manualAction("damage-roll", steps(["damage-roll"]))] })),
    entry("cloaking-blast", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [{ id: "cloaked", kind: "toggle", label: "Cloaked", default: false }], mechanics: [
      { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
      { id: "cloak", kind: "state", stateId: "cloaked", operation: "set", value: true },
    ], actions: [manualAction("become-cloaked", steps(["hope-cost", "cost"], ["cloak"]))] })),
    entry("arcane-reflection", ({ constant, reference, manualAction, input }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: reference("actionInput", { inputId: "hope" }) },
      { id: "feature-roll", kind: "roll", rollType: "feature", dice: { count: reference("actionInput", { inputId: "hope" }), die: 6 } },
    ], actions: [manualAction("reflect", steps(["hope-cost", "cost"], ["feature-roll"]), { inputs: [input("hope", "Hope", constant(1), constant(6), 1)] })] })),
    entry("confusing-aura", ({ constant, reference, usage, manualAction, input }) => ({
      mechanicalCoverage: "partial",
      states: [{ id: "active-layers", kind: "counter", label: "Active Layers", initial: constant(0), minimum: 0 }, usage("confusing-aura-use", "Confusing Aura", "longRest", "onActivation")],
      mechanics: [
        { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 14 },
        { id: "activate-layer", kind: "state", stateId: "active-layers", operation: "set", value: 1 },
        { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: reference("actionInput", { inputId: "layers" }) },
        { id: "add-layers", kind: "state", stateId: "active-layers", operation: "increment", amount: reference("actionInput", { inputId: "layers" }) },
        { id: "feature-roll", kind: "roll", rollType: "feature", dice: { count: reference("tracker", { trackerId: "active-layers", min: 1 }), die: 6 } },
      ],
      actions: [manualAction("spellcast-roll", steps(["spellcast-roll"])), manualAction("confirm-activation", steps(["activate-layer"]), { usageStateId: "confusing-aura-use" }), manualAction("add-layers", steps(["mark-stress", "cost"], ["add-layers"]), { inputs: [input("layers", "Layers", constant(1), constant(20), 1)] }), manualAction("feature-roll", steps(["feature-roll"]))],
    })),
    entry("earthquake", ({ constant, usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("earthquake-use", "Earthquake", "rest", "onActivation")], mechanics: [
      { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 16 },
      { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "physical", dice: { count: constant(3), die: 10, modifier: constant(8) } },
    ], actions: [manualAction("spellcast-roll", steps(["spellcast-roll"])), manualAction("confirm-earthquake", [], { usageStateId: "earthquake-use" }), manualAction("damage-roll", steps(["damage-roll"]))] })),
    entry("sensory-projection", ({ usage, manualAction }) => ({ mechanicalCoverage: "partial", states: [usage("projection-use", "Sensory Projection", "rest", "onActivation"), { id: "projecting", kind: "toggle", label: "Projecting", default: false, transitions: [{ event: "rest", operation: "clear" }] }], mechanics: [
      { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 15 },
    // "Once per rest, make a Spellcast Roll": the roll spends the use. The
    // Projecting switch is a plain mark the player sets on a success.
    ], actions: [manualAction("spellcast-roll", steps(["spellcast-roll"]), { usageStateId: "projection-use" })] })),
    entry("adjust-reality", ({ constant, manualAction }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [{ id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(5) }], actions: [manualAction("adjust-reality", steps(["hope-cost", "cost"]))] })),
    entry("falling-sky", ({ constant, reference, manualAction, input }) => ({ mechanicalCoverage: "partial", states: [], mechanics: [
      { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
      { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: reference("actionInput", { inputId: "stress" }) },
      { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: reference("actionInput", { inputId: "stress" }), die: 20, modifier: reference("actionInput", { inputId: "stress", multiplier: 2 }) } },
    ], actions: [manualAction("spellcast-roll", steps(["spellcast-roll"])), manualAction("falling-sky-damage", steps(["mark-stress", "cost"], ["damage-roll"]), { inputs: [input("stress", "Stress", constant(1), constant(12), 1)] })] })),
  ],
};
