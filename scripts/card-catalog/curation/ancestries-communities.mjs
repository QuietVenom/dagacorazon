import {
  constant,
  reference,
  usage,
  override,
  manualFeature,
  manualAction,
  resourceCostFeature,
} from "../dsl.mjs";

const manualAncestryFeatures = {
  "ancestry.clank#efficient": "Downtime move selection and counting are resolved by the table during a rest.",
  "ancestry.faun#caprine-leap": "Movement permission, obstacles, gaps, and barriers are narrative table facts.",
  "ancestry.firbolg#unshakable": "The player can roll the d6 generically and omit the Stress mark on a 6; no persistent card state changes.",
  "ancestry.fungril#fungril-network": "The generic roller covers the Instinct Roll and communication is narrative.",
  "ancestry.halfling#internal-compass": "The Hope Die reroll is handled by the player's generic dice controls and changes no persistent state.",
  "ancestry.infernis#dread-visage": "Hostility, intimidation, and advantage are contextual table judgments.",
  "ancestry.katari#retracting-claws": "The generic Agility Roll is sufficient and Vulnerable belongs to an external target.",
  "ancestry.orc#sturdy": "Adversary attack disadvantage is GM-owned; the sheet already displays the player's remaining Hit Points.",
  "ancestry.ribbet#amphibious": "Breathing and movement permissions are narrative.",
  "ancestry.simiah#natural-climber": "Balancing, climbing, and advantage are contextual dice choices.",
};
for (const [key, reason] of Object.entries(manualAncestryFeatures)) {
  const [cardId, featureId] = key.split("#");
  override(cardId, featureId, manualFeature(reason));
}

const manualCommunityFeatures = {
  "community.highborne#privilege": "Nobility, negotiation, reputation, and advantage are contextual table judgments.",
  "community.loreborne#well-read": "Historical, cultural, and political relevance is contextual table knowledge.",
  "community.ridgeborne#steady": "Terrain, environment, survival knowledge, and advantage are contextual.",
  "community.slyborne#scoundrel": "Criminal context, lies, hiding, and advantage are narrative table facts.",
  "community.underborne#low-light-living": "Lighting, shadow, activity, and advantage are table facts.",
  "community.wildborne#lightfoot": "Silent movement and any applicable advantage are narrative table facts.",
};
for (const [key, reason] of Object.entries(manualCommunityFeatures)) {
  const [cardId, featureId] = key.split("#");
  override(cardId, featureId, manualFeature(reason));
}

// A feature that works as a weapon declares its damage as a Damage Roll of the
// card, like a spell does. The attack itself is rolled from the Traits.
const weaponDamage = (die, damageType) => ({
  mechanic: { id: "damage-roll", kind: "roll", rollType: "damage", damageType, dice: { count: reference("proficiency"), die } },
  action: manualAction("damage-roll", [{ mechanicId: "damage-roll", role: "effect" }]),
});

const elementalBreath = weaponDamage(8, "magic");
override("ancestry.drakona", "elemental-breath", {
  mechanicalCoverage: "structured",
  states: [], mechanics: [{ id: "attack-roll", kind: "roll", rollType: "attack", trait: "instinct" }, elementalBreath.mechanic], actions: [manualAction("attack-roll", [{ mechanicId: "attack-roll", role: "effect" }]), elementalBreath.action],
});
override("ancestry.galapa", "shell", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [
    { id: "major-threshold", kind: "statModifier", stat: "majorThreshold", operation: "add", value: reference("proficiency") },
    { id: "severe-threshold", kind: "statModifier", stat: "severeThreshold", operation: "add", value: reference("proficiency") },
  ], actions: [],
});
// The Builder fixes every starting Experience at +2, so the chosen Experience
// is the player's mark on this card; the Sheet derives the +1 from it.
override("ancestry.clank", "purposeful-design", {
  mechanicalCoverage: "structured",
  states: [{ id: "experience-bonus", kind: "experienceBonus", label: "Purposeful Design", tiers: [{ count: 1, bonus: 1 }] }],
  mechanics: [], actions: [],
});
override("ancestry.giant", "endurance", { mechanicalCoverage: "structured", states: [], mechanics: [{ id: "max-hp", kind: "statModifier", stat: "maxHp", operation: "add", value: constant(1) }], actions: [] });
override("ancestry.human", "high-stamina", { mechanicalCoverage: "structured", states: [], mechanics: [{ id: "max-stress", kind: "statModifier", stat: "maxStress", operation: "add", value: constant(1) }], actions: [] });
override("ancestry.simiah", "nimble", { mechanicalCoverage: "structured", states: [], mechanics: [{ id: "evasion", kind: "statModifier", stat: "evasion", operation: "add", value: constant(1) }], actions: [] });

for (const [cardId, featureId, resource, amount, actionId] of [
  ["ancestry.drakona", "scales", "stress", 1, "use-scales"],
  ["ancestry.dwarf", "thick-skin", "stress", 2, "use-thick-skin"],
  ["ancestry.dwarf", "increased-fortitude", "hope", 3, "use-increased-fortitude"],
  ["ancestry.faerie", "wings", "stress", 1, "use-wings"],
  ["ancestry.faun", "kick", "stress", 1, "use-kick"],
  ["ancestry.fungril", "death-connection", "stress", 1, "use-death-connection"],
  ["ancestry.human", "adaptability", "stress", 1, "use-adaptability"],
  ["ancestry.infernis", "fearless", "stress", 2, "use-fearless"],
  ["ancestry.katari", "feline-instincts", "hope", 2, "use-feline-instincts"],
  ["ancestry.orc", "tusks", "hope", 1, "use-tusks"],
  ["ancestry.ribbet", "long-tongue", "stress", 1, "use-long-tongue"],
]) override(cardId, featureId, resourceCostFeature(resource, amount, actionId));

// Charge: "mark a Stress to deal 1d12 physical damage". A fixed die, not one
// per point of Proficiency.
const chargeCost = resourceCostFeature("stress", 1, "use-charge");
override("ancestry.firbolg", "charge", {
  ...chargeCost,
  mechanics: [...chargeCost.mechanics, { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "physical", dice: { count: constant(1), die: 12 } }],
  actions: [...chargeCost.actions, manualAction("damage-roll", [{ mechanicId: "damage-roll", role: "effect" }])],
});

const longTongue = weaponDamage(12, "physical");
const longTongueCost = resourceCostFeature("stress", 1, "use-long-tongue");
override("ancestry.ribbet", "long-tongue", {
  ...longTongueCost,
  mechanics: [...longTongueCost.mechanics, { id: "attack-roll", kind: "roll", rollType: "attack", trait: "finesse" }, longTongue.mechanic],
  actions: [...longTongueCost.actions, manualAction("attack-roll", [{ mechanicId: "attack-roll", role: "effect" }]), longTongue.action],
});

override("ancestry.faerie", "luckbender", {
  mechanicalCoverage: "partial", states: [usage("luckbender-use", "Luckbender", "session", "onActivation")],
  mechanics: [{ id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) }],
  actions: [manualAction("use-luckbender", [{ mechanicId: "hope-cost", role: "cost" }], { usageStateId: "luckbender-use" })],
});
// "You ignore disadvantage on Agility Rolls": none arrives on a roll made with
// Agility.
override("ancestry.goblin", "surefooted", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [{ id: "ignore-disadvantage", kind: "statModifier", stat: "agilityRollIgnoresDisadvantage", operation: "add", value: constant(1) }],
  actions: [],
});
// "Mark a Stress to gain advantage on a reaction roll": the press sets it.
const quickReactions = resourceCostFeature("stress", 1, "use-quick-reactions");
override("ancestry.elf", "quick-reactions", {
  ...quickReactions,
  mechanics: [...quickReactions.mechanics, { id: "advantage", kind: "rollEdge", edge: "advantage" }],
  actions: [manualAction("use-quick-reactions", [{ mechanicId: "stress-cost", role: "cost" }, { mechanicId: "advantage", role: "effect" }])],
});
override("ancestry.galapa", "retract", {
  mechanicalCoverage: "partial", states: [{ id: "retracted", kind: "toggle", label: "Retracted", default: false }],
  mechanics: [
    { id: "stress-cost", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "set-retracted", kind: "state", stateId: "retracted", operation: "set", value: true },
    // "Disadvantage on action rolls" while in the shell. The Sheet cannot tell
    // a reaction roll apart, so the player removes it for one.
    { id: "roll-disadvantage", kind: "statModifier", stat: "rollEdge", operation: "add", value: constant(-1), condition: { kind: "toggle", stateId: "retracted", value: true } },
  ],
  actions: [manualAction("retract", [{ mechanicId: "stress-cost", role: "cost" }, { mechanicId: "set-retracted", role: "effect" }])],
});
// "You treat any weapon, ability, spell, or other feature that has a Melee
// range as though it has a Very Close range instead."
override("ancestry.giant", "reach", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [{ id: "melee-reach", kind: "attackRange", from: "Melee", to: "Very Close" }],
  actions: [],
});
override("ancestry.goblin", "danger-sense", {
  mechanicalCoverage: "partial", states: [usage("danger-sense-use", "Danger Sense", "rest", "onActivation")],
  mechanics: [{ id: "stress-cost", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) }],
  actions: [manualAction("use-danger-sense", [{ mechanicId: "stress-cost", role: "cost" }], { usageStateId: "danger-sense-use" })],
});
// "At the start of each session, everyone in your party gains a Hope." The card
// offers the character's own Hope on demand and Start session runs the same
// action; the per-session use keeps the two from both applying it.
override("ancestry.halfling", "luckbringer", {
  mechanicalCoverage: "partial",
  states: [usage("luckbringer-use", "Luckbringer", "session", "onActivation")],
  mechanics: [{ id: "session-hope", kind: "resource", resource: "hope", operation: "gain", amount: constant(1) }],
  actions: [manualAction("gain-session-hope", [{ mechanicId: "session-hope", role: "effect" }], { usageStateId: "luckbringer-use", lifecycleEvent: "sessionStart" })],
});
// "During a rest, you can drop into a trance to choose an additional downtime
// move." The player turns the trance on for a rest; the rest ends it.
override("ancestry.elf", "celestial-trance", {
  mechanicalCoverage: "partial",
  states: [{ id: "trance", kind: "toggle", label: "Trance", default: false, transitions: [{ event: "rest", operation: "clear" }] }],
  mechanics: [], actions: [],
});

override("community.orderborne", "dedicated", {
  mechanicalCoverage: "partial", states: [usage("dedicated-use", "Dedicated", "rest", "onActivation")], mechanics: [],
  actions: [manualAction("use-dedicated", [], { usageStateId: "dedicated-use" })],
});
override("community.seaborne", "know-the-tide", {
  mechanicalCoverage: "partial",
  states: [{ id: "tide-tokens", kind: "tokens", label: "Know the Tide tokens", minimum: 0, maximum: reference("level"), transitions: [{ event: "sessionEnd", operation: "clear" }] }],
  mechanics: [], actions: [],
});
override("community.wanderborne", "nomadic-pack", {
  mechanicalCoverage: "partial", states: [usage("nomadic-pack-use", "Nomadic Pack", "session", "onActivation")],
  mechanics: [{ id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) }],
  actions: [manualAction("use-nomadic-pack", [{ mechanicId: "hope-cost", role: "cost" }], { usageStateId: "nomadic-pack-use" })],
});

