const spell = (manualAction, difficulty, id = "spellcast-roll") => ({
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [{ id, kind: "roll", rollType: "spellcast", trait: "spellcast", ...(difficulty === undefined ? {} : { difficulty }) }],
  actions: [manualAction(id, [{ mechanicId: id, role: "effect" }])],
});

const cost = (constant, manualAction, resource, amount, id) => ({
  mechanicalCoverage: "partial",
  states: [],
  mechanics: [{ id, kind: "resource", resource, operation: resource === "hope" ? "spend" : "mark", amount: constant(amount) }],
  actions: [manualAction(id, [{ mechanicId: id, role: "cost" }])],
});

const rollAndDamage = (constant, manualAction, { difficulty, count, die, modifier, damageType = "magic", attackProfile, weaponRoll = false }) => ({
  mechanicalCoverage: "partial",
  states: [],
  ...(attackProfile ? { attackProfiles: [attackProfile] } : {}),
  mechanics: [
    { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", ...(difficulty === undefined ? {} : { difficulty }) },
    // A second Spellcast Roll the text makes: using what was summoned as a weapon.
    ...(weaponRoll ? [{ id: "weapon-spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" }] : []),
    { id: "damage-roll", kind: "roll", rollType: "damage", damageType, dice: { count, die, ...(modifier ? { modifier } : {}) } },
  ],
  actions: [
    manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
    ...(weaponRoll ? [manualAction("weapon-attack", [{ mechanicId: "weapon-spellcast-roll", role: "effect" }])] : []),
    manualAction("damage-roll", [{ mechanicId: "damage-roll", role: "effect" }]),
  ],
});

export const manifest = {
  key: "codex",
  touchedStats: [],
  entries: [
    {
      cardId: "domain.codex.book-of-ava", featureId: "power-push",
      build: ({ constant, reference, manualAction }) => rollAndDamage(constant, manualAction, {
        count: reference("proficiency"), die: 10, modifier: constant(2),
        attackProfile: { id: "power-push", label: "Power Push", range: "Melee", trait: "spellcast", damage: { kind: "fixed", expression: "d10+2", damageType: "Magical" } },
      }),
    },
    { cardId: "domain.codex.book-of-ava", featureId: "tavas-armor", build: ({ constant, manualAction }) => cost(constant, manualAction, "hope", 1, "spend-hope") },
    {
      cardId: "domain.codex.book-of-ava", featureId: "ice-spike",
      build: ({ constant, reference, manualAction }) => rollAndDamage(constant, manualAction, {
        difficulty: 12, count: reference("proficiency"), die: 6, damageType: "physical", weaponRoll: true,
        attackProfile: { id: "ice-spike", label: "Ice Spike", range: "Far", trait: "spellcast", damage: { kind: "fixed", expression: "d6", damageType: "Physical" } },
      }),
    },
    { cardId: "domain.codex.book-of-illiat", featureId: "slumber", build: ({ manualAction }) => spell(manualAction) },
    {
      cardId: "domain.codex.book-of-illiat", featureId: "arcane-barrage",
      build: ({ reference, usage, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [usage("arcane-barrage-use", "Arcane Barrage", "rest", "onActivation")],
        mechanics: [
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: reference("actionInput", { inputId: "hope" }) },
          { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: reference("actionInput", { inputId: "hope" }), die: 6 } },
        ],
        actions: [manualAction("spend-hope-and-damage-roll", [
          { mechanicId: "spend-hope", role: "cost" },
          { mechanicId: "damage-roll", role: "effect" },
        ], {
          usageStateId: "arcane-barrage-use",
          inputs: [input("hope", "Hope", { kind: "constant", value: 1 }, reference("resource", { resource: "hope", resourceValue: "current" }), 1)],
        })],
      }),
    },
    { cardId: "domain.codex.book-of-illiat", featureId: "telepathy", build: ({ constant, manualAction }) => cost(constant, manualAction, "hope", 1, "spend-hope") },
    {
      cardId: "domain.codex.book-of-tyfar", featureId: "wild-flame",
      build: ({ constant, manualAction }) => rollAndDamage(constant, manualAction, { count: constant(2), die: 6 }),
    },
    { cardId: "domain.codex.book-of-tyfar", featureId: "magic-hand", build: ({ manualFeature }) => manualFeature("The conjured hand, its position, and what it can manipulate are narrative table facts.") },
    { cardId: "domain.codex.book-of-tyfar", featureId: "mysterious-mist", build: ({ manualAction }) => spell(manualAction, 13) },
    { cardId: "domain.codex.book-of-sitil", featureId: "adjust-appearance", build: ({ manualFeature }) => manualFeature("Appearance, clothing, and recognition are narrative table facts.") },
    { cardId: "domain.codex.book-of-sitil", featureId: "parallela", build: ({ constant, manualAction }) => cost(constant, manualAction, "hope", 2, "spend-hope") },
    { cardId: "domain.codex.book-of-sitil", featureId: "illusion", build: ({ manualAction }) => spell(manualAction, 14) },
    {
      cardId: "domain.codex.book-of-vagras", featureId: "runic-lock",
      build: ({ usage, manualAction }) => {
        const base = spell(manualAction, 15);
        return { ...base, states: [usage("runic-lock-use", "Runic Lock", "rest", "manual")] };
      },
    },
    {
      cardId: "domain.codex.book-of-vagras", featureId: "arcane-door",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 13 },
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
        ],
      }),
    },
    { cardId: "domain.codex.book-of-vagras", featureId: "reveal", build: ({ manualAction }) => spell(manualAction) },
    { cardId: "domain.codex.book-of-korvax", featureId: "levitation", build: ({ manualAction }) => spell(manualAction) },
    { cardId: "domain.codex.book-of-korvax", featureId: "recant", build: ({ constant, manualAction }) => cost(constant, manualAction, "hope", 1, "spend-hope") },
    {
      cardId: "domain.codex.book-of-korvax", featureId: "rune-circle",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: constant(1) },
          { id: "damage-roll", kind: "roll", rollType: "damage", damageType: "magic", dice: { count: constant(2), die: 12, modifier: constant(4) } },
        ],
        actions: [
          manualAction("mark-stress", [{ mechanicId: "mark-stress", role: "cost" }]),
          manualAction("damage-roll", [{ mechanicId: "damage-roll", role: "effect" }]),
        ],
      }),
    },
    { cardId: "domain.codex.book-of-norai", featureId: "mystic-tether", build: ({ manualAction }) => spell(manualAction) },
    {
      cardId: "domain.codex.book-of-norai", featureId: "fireball",
      build: ({ constant, reference, manualAction }) => rollAndDamage(constant, manualAction, {
        count: reference("proficiency"), die: 20, modifier: constant(5),
      }),
    },
    {
      cardId: "domain.codex.book-of-exota", featureId: "repudiate",
      build: ({ usage, manualAction }) => {
        const base = spell(manualAction);
        return { ...base, states: [usage("repudiate-use", "Repudiate", "rest", "manual")] };
      },
    },
    {
      cardId: "domain.codex.book-of-exota", featureId: "create-construct",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial", states: [],
        mechanics: [
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
          // The construct's damage, not the character's: a Feature Roll takes no bonus.
          { id: "construct-damage", kind: "roll", rollType: "feature", dice: { count: constant(2), die: 10, modifier: constant(3) } },
        ],
        actions: [
          manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }]),
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("construct-damage", [{ mechanicId: "construct-damage", role: "effect" }]),
        ],
      }),
    },
    {
      cardId: "domain.codex.book-of-grynn", featureId: "arcane-deflection",
      build: ({ constant, usage, manualAction }) => ({
        ...cost(constant, manualAction, "hope", 1, "spend-hope"),
        states: [usage("arcane-deflection-use", "Arcane Deflection", "longRest", "onActivation")],
        actions: [manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }], { usageStateId: "arcane-deflection-use" })],
      }),
    },
    { cardId: "domain.codex.book-of-grynn", featureId: "time-lock", build: ({ manualAction }) => spell(manualAction) },
    {
      cardId: "domain.codex.book-of-grynn", featureId: "wall-of-flame",
      build: ({ constant, manualAction }) => rollAndDamage(constant, manualAction, { difficulty: 15, count: constant(4), die: 10, modifier: constant(3) }),
    },
    {
      cardId: "domain.codex.manifest-wall", featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [usage("manifest-wall-use", "Manifest Wall", "rest", "onActivation")],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 15 },
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(1) },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("confirm-wall", [{ mechanicId: "spend-hope", role: "cost" }], { usageStateId: "manifest-wall-use" }),
        ],
      }),
    },
    {
      cardId: "domain.codex.teleport", featureId: "main",
      build: ({ usage, manualAction }) => {
        const base = spell(manualAction, 16);
        return { ...base, states: [usage("teleport-use", "Teleport", "longRest", "manual")] };
      },
    },
    {
      cardId: "domain.codex.banish", featureId: "main",
      build: ({ constant, reference, usage, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [
          { id: "difficulty", kind: "counter", label: "Difficulty", initial: constant(0), minimum: 0, maximum: constant(20), transitions: [{ event: "rest", operation: "clear" }] },
          { id: "banished", kind: "toggle", label: "Banished Reminder", default: false, transitions: [{ event: "rest", operation: "clear" }] },
          usage("banish-use", "Banish", "rest", "manual"),
        ],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast" },
          { id: "feature-roll", kind: "roll", rollType: "feature", summary: "highest", summaryStateId: "difficulty", dice: { count: reference("spellcastTrait", { min: 1 }), die: 20 } },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("feature-roll", [{ mechanicId: "feature-roll", role: "effect" }]),
        ],
      }),
    },
    {
      cardId: "domain.codex.sigil-of-retribution", featureId: "main",
      build: ({ reference }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "retribution-tokens", kind: "tokens", label: "Retribution Tokens (d8)", minimum: 0, maximum: reference("level", { min: 0 }) }],
        mechanics: [], actions: [],
      }),
    },
    {
      cardId: "domain.codex.book-of-homet", featureId: "pass-through",
      build: ({ usage, manualAction }) => {
        const base = spell(manualAction, 13);
        return { ...base, states: [usage("pass-through-use", "Pass Through", "rest", "manual")] };
      },
    },
    {
      cardId: "domain.codex.book-of-homet", featureId: "plane-gate",
      build: ({ usage, manualAction }) => {
        const base = spell(manualAction, 14);
        return { ...base, states: [usage("plane-gate-use", "Plane Gate", "longRest", "manual")] };
      },
    },
    { cardId: "domain.codex.book-of-vyola", featureId: "memory-delve", build: ({ manualAction }) => spell(manualAction) },
    {
      cardId: "domain.codex.book-of-vyola", featureId: "shared-clarity",
      build: ({ constant, usage, manualAction }) => ({
        ...cost(constant, manualAction, "hope", 1, "spend-hope"),
        states: [usage("shared-clarity-use", "Shared Clarity", "longRest", "onActivation")],
        actions: [manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }], { usageStateId: "shared-clarity-use" })],
      }),
    },
    {
      cardId: "domain.codex.safe-haven", featureId: "main",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "resting", kind: "toggle", label: "Resting Reminder", default: false, transitions: [{ event: "rest", operation: "clear" }] }],
        mechanics: [{ id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(2) }],
        actions: [manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }])],
      }),
    },
    { cardId: "domain.codex.book-of-ronin", featureId: "transform", build: ({ manualAction }) => spell(manualAction, 15, "transform-spellcast-roll") },
    {
      cardId: "domain.codex.book-of-ronin", featureId: "eternal-enervation",
      build: ({ usage, manualAction }) => {
        const base = spell(manualAction, undefined, "enervation-spellcast-roll");
        return { ...base, states: [usage("enervation-use", "Eternal Enervation", "longRest", "manual")] };
      },
    },
    {
      cardId: "domain.codex.disintegration-wave", featureId: "main",
      build: ({ reference, usage, manualAction, input }) => ({
        mechanicalCoverage: "partial",
        states: [usage("disintegration-use", "Disintegration Wave", "longRest", "onActivation")],
        mechanics: [
          { id: "spellcast-roll", kind: "roll", rollType: "spellcast", trait: "spellcast", difficulty: 18 },
          { id: "mark-stress", kind: "resource", resource: "stress", operation: "mark", amount: reference("actionInput", { inputId: "targets" }) },
        ],
        actions: [
          manualAction("spellcast-roll", [{ mechanicId: "spellcast-roll", role: "effect" }]),
          manualAction("mark-target-stress", [{ mechanicId: "mark-stress", role: "cost" }], {
            usageStateId: "disintegration-use",
            inputs: [input("targets", "Targets", { kind: "constant", value: 1 }, reference("resource", { resource: "stress", resourceValue: "remainingCapacity" }), 1)],
          }),
        ],
      }),
    },
    { cardId: "domain.codex.book-of-yarrow", featureId: "timejammer", build: ({ manualAction }) => spell(manualAction, 18) },
    {
      cardId: "domain.codex.book-of-yarrow", featureId: "magic-immunity",
      build: ({ constant, manualAction }) => ({
        mechanicalCoverage: "partial",
        states: [{ id: "immune", kind: "toggle", label: "Magic Immunity", default: false, transitions: [{ event: "rest", operation: "clear" }] }],
        mechanics: [
          { id: "spend-hope", kind: "resource", resource: "hope", operation: "spend", amount: constant(5) },
          { id: "activate-immunity", kind: "state", stateId: "immune", operation: "set", value: true },
          { id: "magic-immunity", kind: "damageImmunity", damageType: "magic", condition: { kind: "toggle", stateId: "immune", value: true } },
        ],
        actions: [manualAction("spend-hope-and-activate", [
          { mechanicId: "spend-hope", role: "cost" },
          { mechanicId: "activate-immunity", role: "effect" },
        ])],
      }),
    },
    {
      cardId: "domain.codex.transcendent-union", featureId: "main",
      build: ({ constant, usage, manualAction }) => ({
        ...cost(constant, manualAction, "hope", 5, "spend-hope"),
        states: [usage("union-use", "Transcendent Union", "longRest", "onActivation")],
        actions: [manualAction("spend-hope", [{ mechanicId: "spend-hope", role: "cost" }], { usageStateId: "union-use" })],
      }),
    },
  ],
};
