import {
  constant,
  reference,
  modeCondition,
  toggleCondition,
  usage,
  override,
  manualFeature,
  manualAction,
} from "../dsl.mjs";

override("class.bard", "hope-make-a-scene", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
  ],
  actions: [manualAction("make-a-scene", [
    { mechanicId: "hope-cost", role: "cost" },
  ])],
});

override("class.bard", "rally", {
  mechanicalCoverage: "partial",
  states: [usage("rally-use", "Rally", "session", "onActivation")],
  mechanics: [{
    id: "rally-die",
    kind: "roll",
    rollType: "feature",
    dice: {
      count: constant(1),
      die: 6,
      upgrades: [{ level: 5, die: 8 }],
      cardUpgrades: [{ definitionId: "subclass.bard.wordsmith.mastery", die: 10 }],
    },
  }],
  // Rolling a Rally Die is free: the once-per-session use is giving the dice,
  // which the player marks with the use's own box.
  actions: [manualAction("rally-die", [
    { mechanicId: "rally-die", role: "effect" },
  ])],
});

override("class.druid", "hope-evolution", {
  mechanicalCoverage: "structured",
  states: [{
    id: "evolution-trait",
    kind: "mode",
    label: "Evolution Trait",
    // Chosen when entering a Beastform with Evolution, never on the card.
    control: "beastform",
    options: ["none", "agility", "strength", "finesse", "instinct", "presence", "knowledge"],
    default: "none",
  }],
  mechanics: [
    ...["agility", "strength", "finesse", "instinct", "presence", "knowledge"].map((trait) =>
      ({ id: `${trait}-bonus`, kind: "statModifier", stat: trait, operation: "add", value: constant(1), condition: modeCondition("evolution-trait", trait) })),
  ],
  actions: [],
});

override("class.druid", "beastform", {
  mechanicalCoverage: "structured",
  states: [{ id: "beastform", kind: "beastform", label: "Beastform", default: null }],
  mechanics: [],
  actions: [],
});
override("class.druid", "wildtouch", manualFeature("Narrative nature effect with no deterministic sheet mutation."));

override("class.guardian", "hope-frontline-tank", {
  mechanicalCoverage: "structured",
  states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
    { id: "clear-armor", kind: "resource", resource: "armorSlots", operation: "clear", amount: constant(2) },
  ],
  actions: [manualAction("frontline-tank", [
    { mechanicId: "hope-cost", role: "cost" },
    { mechanicId: "clear-armor", role: "effect" },
  ])],
});

// Owner review 2026-12-02: one action only. Advancing the die and ending the
// mode are the die's `+` and the mode's own control; the damage bonus and the
// reduced severity change nothing the Sheet holds, so they stay as card text.
override("class.guardian", "unstoppable", {
  mechanicalCoverage: "partial",
  states: [
    { id: "unstoppable", kind: "mode", label: "Unstoppable", options: ["inactive", "active"], default: "inactive", transitions: [{ event: "sceneEnd", operation: "clear" }, { event: "rest", operation: "clear" }] },
    { id: "unstoppable-die", kind: "stepDie", label: "Unstoppable Die", die: 4, upgrades: [{ level: 5, die: 6 }], initialFace: 1, overflow: { stateId: "unstoppable", value: "inactive" }, transitions: [{ event: "sceneEnd", operation: "clear" }, { event: "rest", operation: "clear" }] },
    usage("unstoppable-use", "Unstoppable", "longRest", "onActivation"),
  ],
  mechanics: [
    { id: "activate", kind: "state", stateId: "unstoppable", operation: "set", value: "active" },
    { id: "reset-die", kind: "state", stateId: "unstoppable-die", operation: "set", value: 1 },
    { id: "condition-immunity", kind: "external", target: "table", effect: "prevent-restrained-or-vulnerable" },
    // The die's current value on every Damage Roll while the mode is on.
    { id: "damage-bonus", kind: "statModifier", stat: "damageRolls", operation: "add", value: reference("tracker", { trackerId: "unstoppable-die" }), condition: modeCondition("unstoppable", "active") },
  ],
  actions: [
    manualAction("become-unstoppable", [
      { mechanicId: "activate", role: "effect" },
      { mechanicId: "reset-die", role: "effect" },
      { mechanicId: "condition-immunity", role: "effect" },
    ], { usageStateId: "unstoppable-use" }),
  ],
});

override("class.ranger", "hope-hold-them-off", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
  ],
  actions: [{ id: "hold-them-off", trigger: { kind: "attack", timing: "succeeded" }, selections: [], steps: [
    { mechanicId: "hope-cost", role: "cost" },
  ] }],
});
override("class.ranger", "rangers-focus", {
  mechanicalCoverage: "partial",
  states: [{ id: "focus", kind: "mode", label: "Ranger's Focus", options: ["none", "active"], default: "none" }],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
    { id: "set-focus", kind: "state", stateId: "focus", operation: "set", value: "active" },
    { id: "clear-focus", kind: "state", stateId: "focus", operation: "set", value: "none" },
    { id: "reroll-duality", kind: "rollTransform", operation: "rerollDuality", rollType: "duality", condition: modeCondition("focus", "active") },
  ],
  actions: [
    { id: "set-rangers-focus", trigger: { kind: "attack", timing: "succeeded" }, selections: [], steps: [
      { mechanicId: "hope-cost", role: "cost" },
      { mechanicId: "set-focus", role: "effect" },
    ] },
    { id: "end-focus-to-reroll", trigger: { kind: "attack", timing: "failed" }, selections: [], steps: [
      { mechanicId: "clear-focus", role: "effect" },
      { mechanicId: "reroll-duality", role: "effect" },
    ] },
  ],
});

override("class.rogue", "hope-rogues-dodge", {
  mechanicalCoverage: "structured",
  states: [{ id: "dodge-active", kind: "toggle", label: "Rogue's Dodge", default: false, transitions: [{ event: "rest", operation: "clear" }] }],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
    { id: "enable-dodge", kind: "state", stateId: "dodge-active", operation: "set", value: true },
    { id: "disable-dodge", kind: "state", stateId: "dodge-active", operation: "set", value: false },
    { id: "evasion-bonus", kind: "statModifier", stat: "evasion", operation: "add", value: constant(2), expires: "nextSuccessfulIncomingAttack", condition: toggleCondition("dodge-active") },
  ],
  actions: [
    manualAction("rogues-dodge", [{ mechanicId: "hope-cost", role: "cost" }, { mechanicId: "enable-dodge", role: "effect" }]),
    { id: "expire-dodge", trigger: { kind: "incomingAttack", timing: "succeeded" }, selections: [], steps: [{ mechanicId: "disable-dodge", role: "effect" }] },
  ],
});
override("class.rogue", "cloaked", {
  mechanicalCoverage: "partial",
  // The one Cloaked of the character: the Nightwalker cards turn it on too.
  states: [{ id: "cloaked", kind: "mode", label: "Cloaked", options: ["inactive", "active"], default: "inactive", transitions: [{ event: "rest", operation: "clear" }] }],
  mechanics: [
    { id: "cloak", kind: "state", stateId: "cloaked", operation: "set", value: "active" },
    { id: "reveal", kind: "state", stateId: "cloaked", operation: "set", value: "inactive" },
  ],
  actions: [manualAction("become-cloaked", [{ mechanicId: "cloak", role: "effect" }]), manualAction("reveal", [{ mechanicId: "reveal", role: "effect" }])],
});
override("class.rogue", "sneak-attack", {
  ...manualFeature("The sheet displays the character's derived Tier; the player confirms the contextual trigger and adds that many d6 to damage manually."),
});

override("class.seraph", "hope-life-support", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
    { id: "clear-ally-hp", kind: "external", target: "ally", effect: "clear-hit-point", amount: constant(1) },
  ],
  actions: [manualAction("life-support", [{ mechanicId: "hope-cost", role: "cost" }, { mechanicId: "clear-ally-hp", role: "effect" }])],
});

override("class.seraph", "prayer-dice", {
  mechanicalCoverage: "partial",
  states: [
    {
      id: "prayer-dice",
      kind: "storedResults",
      label: "Prayer Dice",
      die: 4,
      capacity: reference("spellcastTrait", { min: 0 }),
      transitions: [
        {
          event: "sessionStart",
          operation: "roll",
          dice: {
            count: reference("spellcastTrait", { min: 0 }),
            die: 4,
          },
        },
        { event: "sessionEnd", operation: "clear" },
      ],
    },
  ],
  // "You can use a spent die's value to reduce incoming damage, add to a
  // roll's result after the roll is made, or gain Hope equal to the result."
  // The player removes the die they spend and applies its value by hand.
  mechanics: [],
  actions: [],
});

override("class.sorcerer", "hope-volatile-magic", {
  mechanicalCoverage: "structured",
  states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
    { id: "reroll-dice", kind: "rollTransform", operation: "rerollSelected", rollType: "damage", damageType: "magic" },
  ],
  actions: [{ id: "volatile-magic", trigger: { kind: "roll", rollType: "damage", timing: "resolved" }, selections: [], steps: [
    { mechanicId: "hope-cost", role: "cost" },
    { mechanicId: "reroll-dice", role: "effect" },
  ] }],
});
override("class.sorcerer", "arcane-sense", manualFeature("Narrative detection effect with no verifiable target state."));
override("class.sorcerer", "minor-illusion", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 10 },
    { id: "illusion-result", kind: "external", target: "table", effect: "create-minor-illusion" },
  ],
  actions: [manualAction("minor-illusion", [{ mechanicId: "spellcast-roll", role: "effect" }, { mechanicId: "illusion-result", role: "effect" }])],
});
override("class.sorcerer", "channel-raw-power", {
  mechanicalCoverage: "structured",
  states: [usage("channel-use", "Channel Raw Power", "longRest", "onActivation")],
  mechanics: [
    { id: "vault-card", kind: "selectedCardMove", selectionId: "loadout-card", destination: "vault" },
    { id: "gain-hope", kind: "resource", resource: "hope", operation: "gain", amount: reference("selectedCardLevel", { selectionId: "loadout-card" }) },
    { id: "damage-bonus", kind: "rollModifier", rollType: "damage", operation: "add", value: reference("selectedCardLevel", { selectionId: "loadout-card", multiplier: 2 }), appliesTo: "relatedDamageRoll" },
  ],
  actions: [
    {
      id: "channel-for-hope",
      trigger: { kind: "manual" },
      selections: [{ id: "loadout-card", kind: "card", family: "domain", zone: "loadout", count: 1 }],
      steps: [{ mechanicId: "vault-card", role: "cost" }, { mechanicId: "gain-hope", role: "effect" }],
      usageStateId: "channel-use",
    },
    {
      id: "channel-for-damage",
      trigger: { kind: "attack", timing: "succeeded" },
      selections: [{ id: "loadout-card", kind: "card", family: "domain", zone: "loadout", count: 1 }],
      steps: [{ mechanicId: "vault-card", role: "cost" }, { mechanicId: "damage-bonus", role: "effect" }],
      usageStateId: "channel-use",
    },
  ],
});

override("class.warrior", "hope-no-mercy", {
  mechanicalCoverage: "structured",
  states: [{ id: "no-mercy", kind: "toggle", label: "No Mercy", default: false, transitions: [{ event: "rest", operation: "clear" }] }],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
    { id: "activate", kind: "state", stateId: "no-mercy", operation: "set", value: true },
    { id: "attack-bonus", kind: "statModifier", stat: "attackRolls", operation: "add", value: constant(1), expires: "nextRest", condition: toggleCondition("no-mercy") },
  ],
  actions: [manualAction("no-mercy", [{ mechanicId: "hope-cost", role: "cost" }, { mechanicId: "activate", role: "effect" }])],
});
override("class.warrior", "attack-of-opportunity", manualFeature("The player and GM resolve the reaction roll, adversary movement, and damage outside the Character Sheet."));
override("class.warrior", "combat-training", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    // Always on: the Sheet adds it to every physical damage it shows.
    { id: "physical-damage-bonus", kind: "statModifier", stat: "physicalDamageRolls", operation: "add", value: reference("level") },
  ],
  actions: [],
});

override("class.wizard", "hope-not-this-time", {
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [
    { id: "hope-cost", kind: "resource", resource: "hope", operation: "spend", amount: constant(3) },
  ],
  actions: [manualAction("not-this-time", [{ mechanicId: "hope-cost", role: "cost" }])],
});
override("class.wizard", "prestidigitation", manualFeature("Narrative magical effect with no deterministic sheet mutation."));
override("class.wizard", "strange-patterns", {
  mechanicalCoverage: "partial",
  states: [{ id: "pattern-number", kind: "selectedValue", label: "Strange Patterns Number", minimum: 1, maximum: 12, default: 1, changeWindow: "longRest" }],
  mechanics: [
    { id: "gain-hope", kind: "resource", resource: "hope", operation: "gain", amount: constant(1) },
    { id: "clear-stress", kind: "resource", resource: "stress", operation: "clear", amount: constant(1) },
  ],
  actions: [{
    id: "resolve-strange-pattern",
    trigger: { kind: "dualityRoll", timing: "resolved" },
    condition: { kind: "dualityDieMatchesState", stateId: "pattern-number" },
    selections: [],
    steps: [],
    alternatives: [
      { id: "gain-hope", label: "Gain Hope", steps: [{ mechanicId: "gain-hope", role: "effect" }] },
      { id: "clear-stress", label: "Clear Stress", steps: [{ mechanicId: "clear-stress", role: "effect" }] },
    ],
  }],
});

override(
  "subclass.druid.warden-of-the-elements.foundation",
  "elemental-incarnation",
  {
    mechanicalCoverage: "partial",
    states: [
      {
        id: "channeling",
        kind: "mode",
        label: "Channeling",
        options: ["none", "fire", "earth", "water", "air"],
        default: "none",
        // "...until you take Severe damage or until your next rest." The rest
        // clears it; Severe damage is a table fact, so the player clears it.
        transitions: [{ event: "rest", operation: "clear" }],
      },
    ],
    mechanics: [
      {
        id: "channel-stress",
        kind: "resource",
        resource: "stress",
        operation: "mark",
        amount: constant(1),
      },
      ...["fire", "earth", "water", "air"].map((element) => ({
        id: `select-${element}`,
        kind: "state",
        stateId: "channeling",
        operation: "set",
        value: element,
      })),
      {
        id: "earth-major-threshold",
        kind: "statModifier",
        stat: "majorThreshold",
        operation: "add",
        value: reference("proficiency"),
        condition: modeCondition("channeling", "earth"),
      },
      {
        id: "earth-severe-threshold",
        kind: "statModifier",
        stat: "severeThreshold",
        operation: "add",
        value: reference("proficiency"),
        condition: modeCondition("channeling", "earth"),
      },
      // Air: "you can hover, gaining advantage on Agility Rolls".
      {
        id: "air-agility-advantage",
        kind: "statModifier",
        stat: "agilityRollEdge",
        operation: "add",
        value: constant(1),
        condition: modeCondition("channeling", "air"),
      },
      // Fire: "they take 1d10 magic damage". The card rolls it while Fire is
      // channeled; who takes it is the table's call.
      {
        id: "fire-damage-roll",
        kind: "roll",
        rollType: "damage",
        damageType: "magic",
        dice: { count: constant(1), die: 10 },
        condition: modeCondition("channeling", "fire"),
      },
    ],
    actions: [
      ...["fire", "earth", "water", "air"].map((element) => manualAction(`channel-${element}`, [
        { mechanicId: "channel-stress", role: "cost" },
        { mechanicId: `select-${element}`, role: "effect" },
      ])),
      manualAction("fire-damage-roll", [{ mechanicId: "fire-damage-roll", role: "effect" }]),
    ],
  },
);

// Foundation subclass features are intentionally curated instead of inferred from prose.
// Deterministic sheet mutations stay structured; table-facing consequences remain external.
