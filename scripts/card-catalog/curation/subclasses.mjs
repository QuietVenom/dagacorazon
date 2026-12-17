import {
  constant,
  reference,
  cardModeChosenCondition,
  cardModeCondition,
  modeCondition,
  usage,
  override,
  manualFeature,
  manualAction,
  input,
} from "../dsl.mjs";

override("subclass.bard.troubadour.foundation", "gifted-performer", {
  mechanicalCoverage: "partial",
  states: [
    usage("relaxing-song", "Relaxing Song", "longRest", "onActivation"),
    usage("epic-song", "Epic Song", "longRest", "onActivation"),
    usage("heartbreaking-song", "Heartbreaking Song", "longRest", "onActivation"),
  ],
  mechanics: [
    { id: "clear-self-hp", kind: "resource", resource: "hp", operation: "clear", amount: constant(1) },
    { id: "gain-self-hope", kind: "resource", resource: "hope", operation: "gain", amount: constant(1) },
  ],
  actions: [
    manualAction("perform-relaxing-song", [{ mechanicId: "clear-self-hp", role: "effect" }], { usageStateId: "relaxing-song" }),
    manualAction("perform-epic-song", [], { usageStateId: "epic-song" }),
    manualAction("perform-heartbreaking-song", [{ mechanicId: "gain-self-hope", role: "effect" }], { usageStateId: "heartbreaking-song" }),
  ],
});
override("subclass.bard.wordsmith.foundation", "rousing-speech", {
  mechanicalCoverage: "partial",
  states: [usage("rousing-speech", "Rousing Speech", "longRest", "onActivation")],
  mechanics: [],
  actions: [manualAction("give-rousing-speech", [], { usageStateId: "rousing-speech" })],
});
override("subclass.bard.wordsmith.foundation", "heart-of-a-poet", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
  ],
  actions: ["attack", "spellcast", "trait"].map((rollType) => ({
    id: `inspire-${rollType}`,
    trigger: { kind: "roll", rollType, timing: "resolved" },
    selections: [],
    steps: [{ mechanicId: "hope-cost", role: "cost" }],
  })),
});
override("subclass.druid.warden-of-renewal.foundation", "clarity-of-nature", {
  mechanicalCoverage: "partial",
  states: [usage("clarity-of-nature", "Clarity of Nature", "longRest", "onActivation")],
  mechanics: [
    { id: "clear-self-stress", kind: "resource", resource: "stress", operation: "clear", amount: reference("actionInput", { inputId: "self" }) },
  ],
  // The rule clears Stress equal to the Instinct, shared with allies: the
  // Druid's own part is asked for at each use and never exceeds the Instinct.
  actions: [manualAction("use-clarity-of-nature", [{ mechanicId: "clear-self-stress", role: "effect" }], {
    usageStateId: "clarity-of-nature",
    inputs: [input("self", "Stress cleared on self", constant(0), reference("trait", { trait: "instinct", min: 0 }), 0)],
  })],
});
override("subclass.druid.warden-of-renewal.foundation", "regeneration", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
  ],
  actions: [manualAction("regenerate-creature", [{ mechanicId: "hope-cost", role: "cost" }])],
});
override("subclass.guardian.stalwart.foundation", "unwavering", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [
    { id: "major-threshold", kind: "statModifier", stat: "majorThreshold", operation: "add", value: constant(1) },
    { id: "severe-threshold", kind: "statModifier", stat: "severeThreshold", operation: "add", value: constant(1) },
  ], actions: [],
});
override("subclass.guardian.stalwart.foundation", "iron-will", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-armor", kind: "resource", resource: "armorSlots", operation: "mark", amount: constant(1) },
  ],
  actions: [{ id: "use-iron-will", trigger: { kind: "damage", direction: "incoming", timing: "pending" }, condition: { kind: "triggerDamageType", value: "physical" }, selections: [], steps: [{ mechanicId: "mark-armor", role: "cost" }] }],
});
override("subclass.guardian.vengeance.foundation", "at-ease", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [{ id: "max-stress", kind: "statModifier", stat: "maxStress", operation: "add", value: constant(1) }], actions: [],
});
override("subclass.guardian.vengeance.foundation", "revenge", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(2) },
  ],
  actions: [{ id: "take-revenge", trigger: { kind: "incomingAttack", timing: "succeeded" }, condition: { kind: "triggerRange", value: "Melee" }, selections: [], steps: [{ mechanicId: "mark-stress", role: "cost" }] }],
});
override("subclass.ranger.beastbound.foundation", "companion", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [], actions: [],
});
override("subclass.ranger.wayfinder.foundation", "ruthless-predator", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "extra-proficiency-die", kind: "rollTransform", operation: "addDamageDie", rollType: "damage" },
  ],
  actions: [{ id: "use-ruthless-predator", trigger: { kind: "roll", rollType: "damage", timing: "resolved" }, selections: [], steps: [{ mechanicId: "mark-stress", role: "cost" }, { mechanicId: "extra-proficiency-die", role: "effect" }] }],
});
override("subclass.ranger.wayfinder.foundation", "path-forward", manualFeature("Narrative guidance and GM-provided information cannot be verified by the character sheet."));
/** The Rogue's Cloaked: the one state the Nightwalker cards turn on. */
const ROGUE_CLOAKED = { definitionId: "class.rogue", featureId: "cloaked" };
override("subclass.rogue.nightwalker.foundation", "shadow-stepper", {
  mechanicalCoverage: "partial",
  // One Cloaked, the class's: this card turns it on and keeps no copy.
  states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "cloak", kind: "state", on: ROGUE_CLOAKED, stateId: "cloaked", operation: "set", value: "active" },
  ], actions: [manualAction("shadow-step", [{ mechanicId: "mark-stress", role: "cost" }, { mechanicId: "cloak", role: "effect" }])],
});
override("subclass.rogue.syndicate.foundation", "well-connected", manualFeature("Narrative contact creation and availability are decided by the table."));
override("subclass.seraph.divine-wielder.foundation", "spirit-weapon", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
  ], actions: [manualAction("attack-additional-target", [{ mechanicId: "mark-stress", role: "cost" }])],
});
override("subclass.seraph.divine-wielder.foundation", "sparing-touch", {
  mechanicalCoverage: "partial", states: [usage("sparing-touch", "Sparing Touch", "longRest", "onActivation")],
  mechanics: [
    { id: "clear-self-hp", kind: "resource", resource: "hp", operation: "clear", amount: constant(2) },
    { id: "clear-self-stress", kind: "resource", resource: "stress", operation: "clear", amount: constant(2) },
  ],
  actions: [manualAction("use-sparing-touch", [], { usageStateId: "sparing-touch", alternatives: [
    { id: "self-hp", label: "Clear 2 Hit Points", steps: [{ mechanicId: "clear-self-hp", role: "effect" }] },
    { id: "self-stress", label: "Clear 2 Stress", steps: [{ mechanicId: "clear-self-stress", role: "effect" }] },
    { id: "ally", label: "Apply to another creature manually", steps: [] },
  ] })],
});
override("subclass.seraph.winged-sentinel.foundation", "wings-of-light", {
  mechanicalCoverage: "partial",
  states: [{ id: "flying", kind: "toggle", label: "Flying", default: false, transitions: [{ event: "rest", operation: "clear" }] }],
  mechanics: [
    { id: "start-flying", kind: "state", stateId: "flying", operation: "set", value: true },
    { id: "carry-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
  ],
  actions: [
    manualAction("take-flight", [{ mechanicId: "start-flying", role: "effect" }]),
    manualAction("carry-creature", [{ mechanicId: "carry-stress", role: "cost" }]),
    manualAction("wing-strike", [{ mechanicId: "hope-cost", role: "cost" }]),
  ],
});
override("subclass.sorcerer.elemental-origin.foundation", "elementalist", {
  mechanicalCoverage: "partial",
  states: [{ id: "element", kind: "mode", label: "Element", options: ["air", "earth", "fire", "lightning", "water"], default: "air" }],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
    { id: "action-bonus", kind: "rollModifier", rollType: "trait", operation: "add", value: constant(2), appliesTo: "triggeringRoll" },
    { id: "damage-bonus", kind: "rollModifier", rollType: "damage", operation: "add", value: constant(3), appliesTo: "triggeringRoll" },
  ],
  actions: [
    { id: "elemental-action", trigger: { kind: "traitRoll", timing: "before" }, selections: [], steps: [{ mechanicId: "hope-cost", role: "cost" }, { mechanicId: "action-bonus", role: "effect" }] },
    { id: "elemental-damage", trigger: { kind: "damage", direction: "outgoing", timing: "pending" }, selections: [], steps: [{ mechanicId: "hope-cost", role: "cost" }, { mechanicId: "damage-bonus", role: "effect" }] },
  ],
});
override("subclass.sorcerer.primal-origin.foundation", "manipulate-magic", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "action-bonus", kind: "rollModifier", rollType: "trait", operation: "add", value: constant(2), appliesTo: "triggeringRoll" },
    { id: "double-damage-die", kind: "rollTransform", operation: "doubleSelected", rollType: "damage", damageType: "magic" },
  ],
  actions: [{ id: "manipulate-magic", trigger: { kind: "traitRoll", timing: "before" }, selections: [], steps: [{ mechanicId: "mark-stress", role: "cost" }], alternatives: [
    { id: "action-bonus", label: "Add +2 to the action roll", steps: [{ mechanicId: "action-bonus", role: "effect" }] },
    { id: "other-option", label: "Range or additional target (manual)", steps: [] },
  ] }, {
    id: "double-magic-damage", trigger: { kind: "roll", rollType: "damage", timing: "resolved" }, selections: [],
    steps: [{ mechanicId: "mark-stress", role: "cost" }, { mechanicId: "double-damage-die", role: "effect" }],
  }],
});
override("subclass.warrior.call-of-the-brave.foundation", "courage", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [{ id: "gain-hope", kind: "resource", resource: "hope", operation: "gain", amount: constant(1) }],
  actions: [{ id: "gain-courage", trigger: { kind: "dualityRoll", timing: "resolved" }, condition: { kind: "all", conditions: [{ kind: "dualityOutcome", value: "fear" }, { kind: "rollOutcome", value: "failed" }] }, selections: [], steps: [{ mechanicId: "gain-hope", role: "effect" }] }],
});
override("subclass.warrior.call-of-the-brave.foundation", "battle-ritual", {
  mechanicalCoverage: "structured", states: [usage("battle-ritual", "Battle Ritual", "longRest", "onActivation")],
  mechanics: [
    { id: "clear-stress", kind: "resource", resource: "stress", operation: "clear", amount: constant(2) },
    { id: "gain-hope", kind: "resource", resource: "hope", operation: "gain", amount: constant(2) },
  ], actions: [manualAction("perform-battle-ritual", [{ mechanicId: "clear-stress", role: "effect" }, { mechanicId: "gain-hope", role: "effect" }], { usageStateId: "battle-ritual" })],
});
override("subclass.warrior.call-of-the-slayer.foundation", "slayer", {
  mechanicalCoverage: "partial",
  states: [{ id: "slayer-dice", kind: "dicePool", label: "Slayer Dice", die: 6, capacity: reference("proficiency"), transitions: [{ event: "sessionEnd", operation: "clear" }] }],
  mechanics: [
    { id: "store-die", kind: "state", stateId: "slayer-dice", operation: "increment", amount: constant(1) },
    { id: "spend-die", kind: "state", stateId: "slayer-dice", operation: "spend", amount: constant(1) },
    { id: "add-slayer-die-attack", kind: "rollTransform", operation: "addStateDie", rollType: "attack", stateDieId: "slayer-dice" },
    { id: "add-slayer-die-damage", kind: "rollTransform", operation: "addStateDie", rollType: "damage", stateDieId: "slayer-dice" },
    // "At the end of each session, clear any unspent Slayer Dice on this card
    // and gain a Hope per die cleared."
    { id: "hope-per-die", kind: "resource", resource: "hope", operation: "gain", amount: reference("tracker", { trackerId: "slayer-dice" }) },
    { id: "clear-dice", kind: "state", stateId: "slayer-dice", operation: "clear" },
  ],
  actions: [
    { id: "store-slayer-die", trigger: { kind: "dualityRoll", timing: "resolved" }, condition: { kind: "dualityOutcome", value: "hope" }, selections: [], steps: [{ mechanicId: "store-die", role: "effect" }] },
    { id: "spend-slayer-die-attack", trigger: { kind: "roll", rollType: "attack", timing: "resolved" }, selections: [], steps: [{ mechanicId: "spend-die", role: "cost" }, { mechanicId: "add-slayer-die-attack", role: "effect" }] },
    { id: "spend-slayer-die-damage", trigger: { kind: "roll", rollType: "damage", timing: "resolved" }, selections: [], steps: [{ mechanicId: "spend-die", role: "cost" }, { mechanicId: "add-slayer-die-damage", role: "effect" }] },    manualAction("convert-slayer-dice-to-hope", [{ mechanicId: "hope-per-die", role: "effect" }, { mechanicId: "clear-dice", role: "effect" }], { lifecycleEvent: "sessionEnd" }),
  ],
});
override("subclass.wizard.school-of-knowledge.foundation", "prepared", {
  mechanicalCoverage: "partial", domainCardGrants: 1, states: [],
  mechanics: [], actions: [],
});
override("subclass.wizard.school-of-knowledge.foundation", "adept", {
  // The Stress replaces the Hope and doubles the Experience: the player picks
  // one of the character's Experiences and the roll is prepared at twice it.
  mechanicalCoverage: "structured", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "double-experience", kind: "experienceRoll", selectionId: "experience", multiplier: 2 },
  ], actions: [{ id: "use-adept", trigger: { kind: "manual" }, selections: [{ id: "experience", kind: "experience" }], steps: [{ mechanicId: "mark-stress", role: "cost" }, { mechanicId: "double-experience", role: "effect" }] }],
});
override("subclass.wizard.school-of-war.foundation", "battlemage", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [{ id: "max-hp", kind: "statModifier", stat: "maxHp", operation: "add", value: constant(1) }], actions: [],
});
override("subclass.wizard.school-of-war.foundation", "face-your-fear", manualFeature("The player confirms the qualifying attack and adds the extra damage die; no player statistic changes."));

// Specialization and Mastery subclass features are reviewed against the automation
// boundary and the confirmed tier model: they amplify the Foundation kit, so only
// deterministic numeric increments to player-owned state execute; dice manipulation
// and external consequences stay with the player. Allow-lists mirror the Class audit.
export const SPECIALIZATION_FEATURE_AUDIT = {
  "subclass.bard.troubadour.specialization": { maestro: "manual" },
  "subclass.bard.wordsmith.specialization": { eloquent: "partial" },
  "subclass.druid.warden-of-the-elements.specialization": { "elemental-aura": "partial" },
  "subclass.druid.warden-of-renewal.specialization": { "regenerative-reach": "manual", "wardens-protection": "partial" },
  "subclass.guardian.stalwart.specialization": { unrelenting: "structured", "partners-in-arms": "partial" },
  "subclass.guardian.vengeance.specialization": { "act-of-reprisal": "manual" },
  "subclass.ranger.beastbound.specialization": { "expert-training": "structured", "battle-bonded": "manual" },
  "subclass.ranger.wayfinder.specialization": { "elusive-predator": "manual" },
  "subclass.rogue.nightwalker.specialization": { "dark-cloud": "partial", adrenaline: "partial" },
  "subclass.rogue.syndicate.specialization": { "contacts-everywhere": "partial" },
  "subclass.seraph.divine-wielder.specialization": { devout: "partial" },
  "subclass.seraph.winged-sentinel.specialization": { "ethereal-visage": "manual" },
  "subclass.sorcerer.elemental-origin.specialization": { "natural-evasion": "partial" },
  "subclass.sorcerer.primal-origin.specialization": { "enchanted-aid": "partial" },
  "subclass.warrior.call-of-the-brave.specialization": { "rise-to-the-challenge": "manual" },
  "subclass.warrior.call-of-the-slayer.specialization": { "weapon-specialist": "partial" },
  "subclass.wizard.school-of-knowledge.specialization": { accomplished: "partial", "perfect-recall": "structured" },
  "subclass.wizard.school-of-war.specialization": { "conjure-shield": "structured", "fueled-by-fear": "manual" },
};

export const MASTERY_FEATURE_AUDIT = {
  "subclass.bard.troubadour.mastery": { virtuoso: "structured" },
  "subclass.bard.wordsmith.mastery": { "epic-poetry": "partial" },
  "subclass.druid.warden-of-the-elements.mastery": { "elemental-dominion": "partial" },
  "subclass.druid.warden-of-renewal.mastery": { defender: "partial" },
  "subclass.guardian.stalwart.mastery": { undaunted: "structured", "loyal-protector": "partial" },
  "subclass.guardian.vengeance.mastery": { nemesis: "partial" },
  "subclass.ranger.beastbound.mastery": { "advanced-training": "structured", "loyal-friend": "partial" },
  "subclass.ranger.wayfinder.mastery": { "apex-predator": "partial" },
  "subclass.rogue.nightwalker.mastery": { "fleeting-shadow": "partial", "vanishing-act": "partial" },
  "subclass.rogue.syndicate.mastery": { "reliable-backup": "partial" },
  "subclass.seraph.divine-wielder.mastery": { "sacred-resonance": "manual" },
  "subclass.seraph.winged-sentinel.mastery": { ascendant: "structured", "power-of-the-gods": "manual" },
  "subclass.sorcerer.elemental-origin.mastery": { transcendence: "partial" },
  "subclass.sorcerer.primal-origin.mastery": { "arcane-charge": "partial" },
  "subclass.warrior.call-of-the-brave.mastery": { camaraderie: "manual" },
  "subclass.warrior.call-of-the-slayer.mastery": { "martial-preparation": "manual" },
  "subclass.wizard.school-of-knowledge.mastery": { brilliant: "partial", "honed-expertise": "partial" },
  "subclass.wizard.school-of-war.mastery": { "thrive-in-chaos": "partial", "have-no-fear": "manual" },
};

export function assertSubclassTierAudit(groups, tier, audit) {
  const subclasses = groups.find((group) => group.key === "subclasses")?.definitions ?? [];
  const cards = subclasses.filter((card) => card.tier === tier);
  for (const card of cards) {
    const audited = audit[card.id];
    if (!audited) throw new Error(`Missing ${tier} feature audit for ${card.id}`);
    const actual = Object.fromEntries(card.features.map((feature) => [feature.id, feature.mechanicalCoverage]));
    if (JSON.stringify(Object.keys(actual).sort()) !== JSON.stringify(Object.keys(audited).sort())) {
      throw new Error(`${tier} feature audit does not match ${card.id}`);
    }
    for (const [featureId, coverage] of Object.entries(audited)) {
      if (actual[featureId] !== coverage) throw new Error(`${tier} feature audit coverage mismatch for ${card.id}#${featureId}`);
      const feature = card.features.find((item) => item.id === featureId);
      if (coverage === "manual" && !feature.manualReason) {
        throw new Error(`${tier} manual feature without rationale: ${card.id}#${featureId}`);
      }
    }
  }
  const auditedIds = Object.keys(audit);
  for (const id of auditedIds) {
    if (!cards.some((card) => card.id === id)) throw new Error(`${tier} audit references unknown card ${id}`);
  }
}

// ── Specialization ──────────────────────────────────────────────────────────

override("subclass.bard.troubadour.specialization", "maestro", manualFeature("The Rally Die recipient is an ally; their Hope gain or Stress clear belongs to their own sheet and the table."));
override("subclass.bard.wordsmith.specialization", "eloquent", {
  mechanicalCoverage: "partial",
  states: [usage("eloquent-use", "Eloquent", "session", "onActivation")],
  mechanics: [{ id: "encourage-instruction", kind: "external", target: "table", effect: "resolve-eloquent-benefit" }],
  actions: [manualAction("encourage-ally", [{ mechanicId: "encourage-instruction", role: "effect" }], { usageStateId: "eloquent-use" })],
});
// "Once per rest while Channeling": the Foundation's Channeling mode is the
// player's own mark, so the aura waits until an element is chosen there.
override("subclass.druid.warden-of-the-elements.specialization", "elemental-aura", {
  mechanicalCoverage: "partial",
  activation: cardModeChosenCondition(
    "subclass.druid.warden-of-the-elements.foundation",
    "elemental-incarnation",
    "channeling",
    "none",
  ),
  states: [usage("elemental-aura-use", "Elemental Aura", "rest", "onActivation")],
  mechanics: [{ id: "aura-instruction", kind: "external", target: "table", effect: "resolve-elemental-aura" }],
  actions: [manualAction("assume-aura", [{ mechanicId: "aura-instruction", role: "effect" }], { usageStateId: "elemental-aura-use" })],
});
override("subclass.druid.warden-of-renewal.specialization", "regenerative-reach", manualFeature("It extends Regeneration's range; range and positioning are table facts outside the sheet."));
override("subclass.druid.warden-of-renewal.specialization", "wardens-protection", {
  mechanicalCoverage: "partial",
  states: [usage("wardens-protection-use", "Warden's Protection", "longRest", "onActivation")],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(2) },
    { id: "ally-count-roll", kind: "roll", rollType: "feature", dice: { count: constant(1), die: 4 } },
    { id: "heal-instruction", kind: "external", target: "ally", effect: "clear-2-hp-on-rolled-allies" },
  ],
  actions: [manualAction("wardens-protection", [
    { mechanicId: "hope-cost", role: "cost" },
    { mechanicId: "ally-count-roll", role: "effect" },
    { mechanicId: "heal-instruction", role: "effect" },
  ], { usageStateId: "wardens-protection-use" })],
});
override("subclass.guardian.stalwart.specialization", "unrelenting", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [
    { id: "major-threshold", kind: "statModifier", stat: "majorThreshold", operation: "add", value: constant(2) },
    { id: "severe-threshold", kind: "statModifier", stat: "severeThreshold", operation: "add", value: constant(2) },
  ], actions: [],
});
override("subclass.guardian.stalwart.specialization", "partners-in-arms", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-armor", kind: "resource", resource: "armorSlots", operation: "mark", amount: constant(1) },
    { id: "reduce-instruction", kind: "external", target: "ally", effect: "reduce-ally-damage-severity" },
  ],
  actions: [manualAction("protect-partner", [
    { mechanicId: "mark-armor", role: "cost" },
    { mechanicId: "reduce-instruction", role: "effect" },
  ])],
});
override("subclass.guardian.vengeance.specialization", "act-of-reprisal", manualFeature("The +1 Proficiency targets a remembered adversary on a future attack; the sheet stores no adversary or pending-bonus state."));
override("subclass.ranger.beastbound.specialization", "expert-training", {
  mechanicalCoverage: "structured", states: [], mechanics: [], actions: [],
});
override("subclass.ranger.beastbound.specialization", "battle-bonded", manualFeature("The +2 Evasion depends on the adversary's position relative to the companion; the player applies it to the confirmed attack."));
override("subclass.ranger.wayfinder.specialization", "elusive-predator", manualFeature("The +2 Evasion applies against the Focus's confirmed attack; the attack's identity is a table fact."));
override("subclass.rogue.nightwalker.specialization", "dark-cloud", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "cloud-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 15 },
    { id: "cloud-instruction", kind: "external", target: "table", effect: "resolve-dark-cloud-area" },
  ],
  actions: [manualAction("create-dark-cloud", [
    { mechanicId: "cloud-roll", role: "effect" },
    { mechanicId: "cloud-instruction", role: "effect" },
  ])],
});
override("subclass.rogue.nightwalker.specialization", "adrenaline", {
  mechanicalCoverage: "partial",
  // Vulnerable is the character's own condition, set on the Sheet; the
  // bonus is projected on every damage roll while it is on.
  states: [],
  mechanics: [
    { id: "damage-bonus", kind: "statModifier", stat: "damageRolls", operation: "add", value: reference("level"), condition: { kind: "characterCondition", condition: "vulnerable" } },
  ],
  actions: [],
});
override("subclass.rogue.syndicate.specialization", "contacts-everywhere", {
  mechanicalCoverage: "partial",
  states: [usage("contacts-everywhere-use", "Contacts Everywhere", "session", "onActivation")],
  mechanics: [{ id: "contact-instruction", kind: "external", target: "table", effect: "resolve-contact-benefit" }],
  actions: [manualAction("call-contact", [{ mechanicId: "contact-instruction", role: "effect" }], { usageStateId: "contacts-everywhere-use" })],
});
override("subclass.seraph.divine-wielder.specialization", "devout", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "sparing-touch-extra-use", kind: "usageLimitBonus", target: { definitionId: "subclass.seraph.divine-wielder.foundation", featureId: "sparing-touch", stateId: "sparing-touch" }, amount: 1 },
  ], actions: [],
});
override("subclass.seraph.winged-sentinel.specialization", "ethereal-visage", manualFeature("Advantage while flying and trading a Hope gain for the GM's Fear pool are table-owned outcomes."));
override("subclass.sorcerer.elemental-origin.specialization", "natural-evasion", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "evasion-roll", kind: "roll", rollType: "feature", dice: { count: constant(1), die: 6 } },
    { id: "evasion-instruction", kind: "external", target: "table", effect: "add-result-to-evasion-against-attack" },
  ],
  actions: [{ id: "natural-evasion", trigger: { kind: "incomingAttack", timing: "succeeded" }, selections: [], steps: [
    { mechanicId: "mark-stress", role: "cost" },
    { mechanicId: "evasion-roll", role: "effect" },
    { mechanicId: "evasion-instruction", role: "effect" },
  ] }],
});
override("subclass.sorcerer.primal-origin.specialization", "enchanted-aid", {
  mechanicalCoverage: "partial",
  states: [usage("enchanted-aid-swap", "Enchanted Aid Swap", "longRest", "onActivation")],
  mechanics: [{ id: "swap-instruction", kind: "external", target: "ally", effect: "swap-ally-duality-results" }],
  actions: [manualAction("swap-ally-duality", [{ mechanicId: "swap-instruction", role: "effect" }], { usageStateId: "enchanted-aid-swap" })],
});
override("subclass.warrior.call-of-the-brave.specialization", "rise-to-the-challenge", manualFeature("Rolling a d20 Hope Die changes the physical dice the player rolls; the sheet keeps the rule visible while Hit Points make it applicable."));
override("subclass.warrior.call-of-the-slayer.specialization", "weapon-specialist", {
  mechanicalCoverage: "partial",
  states: [usage("weapon-specialist-reroll", "Weapon Specialist Rerolls", "longRest", "onActivation")],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
    { id: "secondary-die-instruction", kind: "external", target: "table", effect: "add-secondary-weapon-damage-die" },
  ],
  actions: [
    manualAction("add-secondary-die", [
      { mechanicId: "hope-cost", role: "cost" },
      { mechanicId: "secondary-die-instruction", role: "effect" },
    ]),
    manualAction("reroll-slayer-ones", [], { usageStateId: "weapon-specialist-reroll" }),
  ],
});
override("subclass.wizard.school-of-knowledge.specialization", "accomplished", {
  mechanicalCoverage: "partial", domainCardGrants: 1, states: [],
  mechanics: [], actions: [],
});
override("subclass.wizard.school-of-knowledge.specialization", "perfect-recall", {
  mechanicalCoverage: "structured",
  states: [usage("perfect-recall-use", "Perfect Recall", "rest", "manual")],
  mechanics: [{ id: "recall-discount", kind: "recallCostReduction", amount: 1, usageStateId: "perfect-recall-use" }],
  actions: [],
});
override("subclass.wizard.school-of-war.specialization", "conjure-shield", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [{ id: "evasion-bonus", kind: "statModifier", stat: "evasion", operation: "add", value: reference("proficiency"), condition: { kind: "characterResource", resource: "hope", operator: "gte", value: 2 } }],
  actions: [],
});
override("subclass.wizard.school-of-war.specialization", "fueled-by-fear", manualFeature("It amplifies Face Your Fear's situational extra damage, which is intentionally manual."));

// ── Mastery ─────────────────────────────────────────────────────────────────

override("subclass.bard.troubadour.mastery", "virtuoso", {
  mechanicalCoverage: "structured", states: [],
  mechanics: ["relaxing-song", "epic-song", "heartbreaking-song"].map((song) => ({
    id: `${song}-extra-use`,
    kind: "usageLimitBonus",
    target: { definitionId: "subclass.bard.troubadour.foundation", featureId: "gifted-performer", stateId: song },
    amount: 1,
  })), actions: [],
});
override("subclass.bard.wordsmith.mastery", "epic-poetry", {
  mechanicalCoverage: "partial", states: [], mechanics: [], actions: [],
});
// The Channeling element lives on the Foundation card. Air and Fire give a
// flat number, projected while that element is chosen; Earth rolls dice and
// Water answers an attack, so both stay in the official text.
override("subclass.druid.warden-of-the-elements.mastery", "elemental-dominion", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    { id: "air-evasion", kind: "statModifier", stat: "evasion", operation: "add", value: constant(1), condition: cardModeCondition("subclass.druid.warden-of-the-elements.foundation", "elemental-incarnation", "channeling", "air") },
    { id: "fire-damage-proficiency", kind: "damageProficiencyModifier", operation: "add", value: constant(1), condition: cardModeCondition("subclass.druid.warden-of-the-elements.foundation", "elemental-incarnation", "channeling", "fire") },
  ],
  actions: [],
});
override("subclass.druid.warden-of-renewal.mastery", "defender", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "reduce-instruction", kind: "external", target: "ally", effect: "reduce-ally-hp-marked-by-1" },
  ],
  actions: [manualAction("defend-ally", [
    { mechanicId: "mark-stress", role: "cost" },
    { mechanicId: "reduce-instruction", role: "effect" },
  ])],
});
override("subclass.guardian.stalwart.mastery", "undaunted", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [
    { id: "major-threshold", kind: "statModifier", stat: "majorThreshold", operation: "add", value: constant(3) },
    { id: "severe-threshold", kind: "statModifier", stat: "severeThreshold", operation: "add", value: constant(3) },
  ], actions: [],
});
override("subclass.guardian.stalwart.mastery", "loyal-protector", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "protect-instruction", kind: "external", target: "ally", effect: "take-ally-damage-instead" },
  ],
  actions: [manualAction("protect-ally", [
    { mechanicId: "mark-stress", role: "cost" },
    { mechanicId: "protect-instruction", role: "effect" },
  ])],
});
override("subclass.guardian.vengeance.mastery", "nemesis", {
  mechanicalCoverage: "partial",
  states: [{ id: "prioritized", kind: "mode", label: "Prioritized", options: ["inactive", "active"], default: "inactive", transitions: [{ event: "rest", operation: "clear" }] }],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(2) },
    { id: "set-prioritized", kind: "state", stateId: "prioritized", operation: "set", value: "active" },
    { id: "end-prioritized", kind: "state", stateId: "prioritized", operation: "set", value: "inactive" },
    { id: "swap-duality", kind: "triggerMutation", operation: "swapDualityDice", condition: modeCondition("prioritized", "active") },
  ],
  actions: [
    { id: "prioritize", trigger: { kind: "manual" }, condition: modeCondition("prioritized", "inactive"), selections: [], steps: [
      { mechanicId: "hope-cost", role: "cost" },
      { mechanicId: "set-prioritized", role: "effect" },
    ] },
    { id: "swap-against-prioritized", trigger: { kind: "dualityRoll", timing: "resolved" }, selections: [], steps: [{ mechanicId: "swap-duality", role: "effect" }] },
    manualAction("end-prioritized", [{ mechanicId: "end-prioritized", role: "effect" }]),
  ],
});
override("subclass.ranger.beastbound.mastery", "advanced-training", {
  mechanicalCoverage: "structured", states: [], mechanics: [], actions: [],
});
// The use is this card's mark. Who takes the damage is chosen in the
// Companion module, which marks the Hit Point or the Companion's Stress.
override("subclass.ranger.beastbound.mastery", "loyal-friend", {
  mechanicalCoverage: "partial", states: [usage("use", "Loyal Friend", "longRest")], mechanics: [], actions: [],
});
override("subclass.ranger.wayfinder.mastery", "apex-predator", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
    { id: "fear-instruction", kind: "external", target: "gm", effect: "remove-fear-on-successful-attack" },
  ],
  actions: [manualAction("hunt-the-focus", [
    { mechanicId: "hope-cost", role: "cost" },
    { mechanicId: "fear-instruction", role: "effect" },
  ])],
});
override("subclass.rogue.nightwalker.mastery", "fleeting-shadow", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [{ id: "evasion-bonus", kind: "statModifier", stat: "evasion", operation: "add", value: constant(1) }],
  actions: [],
});
override("subclass.rogue.nightwalker.mastery", "vanishing-act", {
  mechanicalCoverage: "partial",
  // One Cloaked, the class's: this card turns it on and keeps no copy. The
  // player ends it with the class's switch.
  states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "set-cloaked", kind: "state", on: ROGUE_CLOAKED, stateId: "cloaked", operation: "set", value: "active" },
  ],
  actions: [
    manualAction("vanish", [
      { mechanicId: "mark-stress", role: "cost" },
      { mechanicId: "set-cloaked", role: "effect" },
    ]),
  ],
});
override("subclass.rogue.syndicate.mastery", "reliable-backup", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "contacts-extra-uses", kind: "usageLimitBonus", target: { definitionId: "subclass.rogue.syndicate.specialization", featureId: "contacts-everywhere", stateId: "contacts-everywhere-use" }, amount: 2 },
  ], actions: [],
});
override("subclass.seraph.divine-wielder.mastery", "sacred-resonance", manualFeature("Matching damage dice are read and doubled by the player from the real roll; the sheet never rewrites dice results."));
override("subclass.seraph.winged-sentinel.mastery", "ascendant", {
  mechanicalCoverage: "structured", states: [],
  mechanics: [{ id: "severe-threshold", kind: "statModifier", stat: "severeThreshold", operation: "add", value: constant(4) }],
  actions: [],
});
override("subclass.seraph.winged-sentinel.mastery", "power-of-the-gods", manualFeature("It amplifies Wings of Light's situational extra damage die, which stays player-rolled guidance."));
{
  const transcendenceBenefits = [
    { id: "severe-threshold", stat: "severeThreshold", value: 4 },
    { id: "trait-agility", stat: "agility", value: 1 },
    { id: "trait-strength", stat: "strength", value: 1 },
    { id: "trait-finesse", stat: "finesse", value: 1 },
    { id: "trait-instinct", stat: "instinct", value: 1 },
    { id: "trait-presence", stat: "presence", value: 1 },
    { id: "trait-knowledge", stat: "knowledge", value: 1 },
    { id: "proficiency", stat: "proficiency", value: 1 },
    { id: "evasion", stat: "evasion", value: 2 },
  ];
  const benefitOptions = ["none", ...transcendenceBenefits.map((benefit) => benefit.id)];
  override("subclass.sorcerer.elemental-origin.mastery", "transcendence", {
    mechanicalCoverage: "partial",
    states: [
      usage("transcendence-use", "Transcendence", "longRest", "onActivation"),
      { id: "transcendence", kind: "mode", label: "Transcendence", options: ["inactive", "active"], default: "inactive", transitions: [{ event: "rest", operation: "clear" }] },
      { id: "first-benefit", kind: "mode", label: "First benefit", control: "module", options: benefitOptions, default: "none", transitions: [{ event: "rest", operation: "clear" }] },
      { id: "second-benefit", kind: "mode", label: "Second benefit", control: "module", options: benefitOptions, default: "none", transitions: [{ event: "rest", operation: "clear" }] },
    ],
    mechanics: [
      { id: "activate", kind: "state", stateId: "transcendence", operation: "set", value: "active" },
      ...["first-benefit", "second-benefit"].flatMap((slot) =>
        transcendenceBenefits.map((benefit) => ({
          id: `${slot}-${benefit.id}`,
          kind: "statModifier",
          stat: benefit.stat,
          operation: "add",
          value: constant(benefit.value),
          condition: { kind: "all", conditions: [modeCondition("transcendence", "active"), modeCondition(slot, benefit.id)] },
        })),
      ),
    ],
    // Two benefits are chosen before transforming; the same one may be taken
    // twice and adds up (owner, 2026-12-16, checked against Demiplane).
    actions: [manualAction("become-transcendent", [{ mechanicId: "activate", role: "effect" }], {
      usageStateId: "transcendence-use",
      condition: {
        kind: "all",
        conditions: ["first-benefit", "second-benefit"].map((slot) =>
          cardModeChosenCondition("subclass.sorcerer.elemental-origin.mastery", "transcendence", slot, "none"),
        ),
      },
    })],
  });
}
override("subclass.sorcerer.primal-origin.mastery", "arcane-charge", {
  mechanicalCoverage: "partial",
  states: [{ id: "charged", kind: "mode", label: "Charged", options: ["inactive", "active"], default: "inactive", transitions: [{ event: "longRest", operation: "clear" }] }],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(2) },
    { id: "set-charged", kind: "state", stateId: "charged", operation: "set", value: "active" },
    { id: "clear-charged", kind: "state", stateId: "charged", operation: "set", value: "inactive" },
    { id: "damage-bonus", kind: "rollModifier", rollType: "damage", operation: "add", value: constant(10), appliesTo: "triggeringRoll", condition: modeCondition("charged", "active") },
    { id: "difficulty-instruction", kind: "external", target: "gm", effect: "reaction-difficulty-plus-3", condition: modeCondition("charged", "active") },
  ],
  actions: [
    manualAction("charge-from-magic-damage", [{ mechanicId: "set-charged", role: "effect" }]),
    manualAction("charge-with-hope", [
      { mechanicId: "hope-cost", role: "cost" },
      { mechanicId: "set-charged", role: "effect" },
    ]),
    { id: "empower-damage", trigger: { kind: "roll", rollType: "damage", timing: "unresolved" }, selections: [], steps: [
      { mechanicId: "damage-bonus", role: "effect" },
      { mechanicId: "clear-charged", role: "effect" },
    ] },
    manualAction("raise-reaction-difficulty", [
      { mechanicId: "difficulty-instruction", role: "effect" },
      { mechanicId: "clear-charged", role: "effect" },
    ]),
  ],
});
override("subclass.warrior.call-of-the-brave.mastery", "camaraderie", manualFeature("Tag Team Rolls and their Hope costs are agreements between players at the table; the sheet tracks no Tag Team state."));
override("subclass.warrior.call-of-the-slayer.mastery", "martial-preparation", manualFeature("The downtime move grants Slayer Dice to allies on their own sheets; the Warrior's own die uses the existing Slayer Dice pool."));
override("subclass.wizard.school-of-knowledge.mastery", "brilliant", {
  mechanicalCoverage: "partial", domainCardGrants: 1, states: [],
  mechanics: [], actions: [],
});
override("subclass.wizard.school-of-knowledge.mastery", "honed-expertise", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [{ id: "expertise-roll", kind: "roll", rollType: "feature", dice: { count: constant(1), die: 6 } }],
  actions: [manualAction("roll-honed-expertise", [
    { mechanicId: "expertise-roll", role: "effect" },
  ])],
});
override("subclass.wizard.school-of-war.mastery", "thrive-in-chaos", {
  mechanicalCoverage: "partial", states: [],
  mechanics: [
    { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
    { id: "extra-hp-instruction", kind: "external", target: "gm", effect: "target-marks-additional-hp" },
  ],
  actions: [{ id: "thrive-in-chaos", trigger: { kind: "attack", timing: "succeeded" }, selections: [], steps: [
    { mechanicId: "mark-stress", role: "cost" },
    { mechanicId: "extra-hp-instruction", role: "effect" },
  ] }],
});
override("subclass.wizard.school-of-war.mastery", "have-no-fear", manualFeature("It amplifies Face Your Fear's situational extra damage, which is intentionally manual."));

