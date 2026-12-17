// Every Class feature is reviewed against the Character Sheet automation boundary.
// This is deliberately an allow-list: adding an SRD feature requires an explicit decision.
export const CLASS_FEATURE_AUDIT = {
  "class.bard": { "hope-make-a-scene": "partial", rally: "partial" },
  "class.druid": { "hope-evolution": "structured", beastform: "structured", wildtouch: "manual" },
  "class.guardian": { "hope-frontline-tank": "structured", unstoppable: "partial" },
  "class.ranger": { "hope-hold-them-off": "partial", "rangers-focus": "partial" },
  "class.rogue": { "hope-rogues-dodge": "structured", cloaked: "partial", "sneak-attack": "manual" },
  "class.seraph": { "hope-life-support": "partial", "prayer-dice": "partial" },
  "class.sorcerer": { "hope-volatile-magic": "structured", "arcane-sense": "manual", "minor-illusion": "partial", "channel-raw-power": "structured" },
  "class.warrior": { "hope-no-mercy": "structured", "attack-of-opportunity": "manual", "combat-training": "partial" },
  "class.wizard": { "hope-not-this-time": "partial", prestidigitation: "manual", "strange-patterns": "partial" },
};

export const ANCESTRY_FEATURE_AUDIT = {
  "ancestry.clank": { "purposeful-design": "structured", efficient: "manual" },
  "ancestry.drakona": { scales: "partial", "elemental-breath": "structured" },
  "ancestry.dwarf": { "thick-skin": "partial", "increased-fortitude": "partial" },
  "ancestry.elf": { "quick-reactions": "partial", "celestial-trance": "partial" },
  "ancestry.faerie": { luckbender: "partial", wings: "partial" },
  "ancestry.faun": { "caprine-leap": "manual", kick: "partial" },
  "ancestry.firbolg": { charge: "partial", unshakable: "manual" },
  "ancestry.fungril": { "fungril-network": "manual", "death-connection": "partial" },
  "ancestry.galapa": { shell: "structured", retract: "partial" },
  "ancestry.giant": { endurance: "structured", reach: "partial" },
  "ancestry.goblin": { surefooted: "structured", "danger-sense": "partial" },
  "ancestry.halfling": { luckbringer: "partial", "internal-compass": "manual" },
  "ancestry.human": { "high-stamina": "structured", adaptability: "partial" },
  "ancestry.infernis": { fearless: "partial", "dread-visage": "manual" },
  "ancestry.katari": { "feline-instincts": "partial", "retracting-claws": "manual" },
  "ancestry.orc": { sturdy: "manual", tusks: "partial" },
  "ancestry.ribbet": { amphibious: "manual", "long-tongue": "partial" },
  "ancestry.simiah": { "natural-climber": "manual", nimble: "structured" },
};

export const COMMUNITY_FEATURE_AUDIT = {
  "community.highborne": { privilege: "manual" },
  "community.loreborne": { "well-read": "manual" },
  "community.orderborne": { dedicated: "partial" },
  "community.ridgeborne": { steady: "manual" },
  "community.seaborne": { "know-the-tide": "partial" },
  "community.slyborne": { scoundrel: "manual" },
  "community.underborne": { "low-light-living": "manual" },
  "community.wanderborne": { "nomadic-pack": "partial" },
  "community.wildborne": { lightfoot: "manual" },
};

export function assertFamilyFeatureAudit(groups, groupKey, audit, label) {
  const cards = groups.find((group) => group.key === groupKey)?.definitions ?? [];
  for (const card of cards) {
    const audited = audit[card.id];
    if (!audited) throw new Error(`Missing ${label} feature audit for ${card.id}`);
    const actual = Object.fromEntries(card.features.map((feature) => [feature.id, feature.mechanicalCoverage]));
    if (JSON.stringify(Object.keys(actual).sort()) !== JSON.stringify(Object.keys(audited).sort())) {
      throw new Error(`${label} feature audit does not match ${card.id}`);
    }
    for (const [featureId, coverage] of Object.entries(audited)) {
      if (actual[featureId] !== coverage) throw new Error(`${label} feature audit coverage mismatch for ${card.id}#${featureId}`);
      const feature = card.features.find((candidate) => candidate.id === featureId);
      if (coverage === "manual" && !feature?.manualReason?.trim()) {
        throw new Error(`${label} manual feature without rationale: ${card.id}#${featureId}`);
      }
    }
  }
  for (const id of Object.keys(audit)) {
    if (!cards.some((card) => card.id === id)) throw new Error(`${label} audit references unknown card ${id}`);
  }
}

export function assertClassFeatureAudit(groups) {
  const classes = groups.find((group) => group.key === "classes")?.definitions ?? [];
  for (const card of classes) {
    const audited = CLASS_FEATURE_AUDIT[card.id];
    if (!audited) throw new Error(`Missing Class feature audit for ${card.id}`);
    const actual = Object.fromEntries(card.features.map((feature) => [feature.id, feature.mechanicalCoverage]));
    if (JSON.stringify(Object.keys(actual).sort()) !== JSON.stringify(Object.keys(audited).sort())) {
      throw new Error(`Class feature audit does not match ${card.id}`);
    }
    for (const [featureId, coverage] of Object.entries(audited)) {
      if (actual[featureId] !== coverage) throw new Error(`Class feature audit coverage mismatch for ${card.id}#${featureId}`);
    }
  }
}


