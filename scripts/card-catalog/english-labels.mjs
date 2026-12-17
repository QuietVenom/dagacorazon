// English labels of card controls are the identifier in words
// (`lib/card-labels.ts`). This manifest writes a label only where that reads
// wrong: a name with an apostrophe or a hyphen, a small word, "HP". The label
// is text, so it is written into the English content, never the definition.
export const ENGLISH_LABELS = {
  "class.bard#hope-make-a-scene": { "action.make-a-scene": "Make a Scene" },
  "class.rogue#hope-rogues-dodge": { "action.rogues-dodge": "Rogue's Dodge" },
  "domain.blade.champions-edge#main": { "action.champions-edge": "Champion’s Edge" },
  "domain.blade.battle-hardened#main": { "action.battle-hardened": "Battle-Hardened" },
  "domain.blade.gore-and-glory#main": { "action.gore-and-glory": "Gore and Glory" },
  "domain.blade.reapers-strike#main": { "action.reapers-strike": "Reaper’s Strike" },
  "domain.midnight.spellcharge#main": { "action.spend-tokens-and-roll": "Spend Tokens and Roll" },
  "domain.midnight.twilight-toll#main": { "action.spend-tokens-and-roll": "Spend Tokens and Roll" },
  "domain.sage.thorn-skin#main": { "action.spend-tokens-and-roll": "Spend Tokens and Roll" },
  "domain.bone.strategic-approach#main": { "effect.add-d8-to-damage": "Add a d8 to the Damage" },
  "subclass.druid.warden-of-renewal.specialization#wardens-protection": {
    "action.wardens-protection": "Warden's Protection",
    "effect.clear-2-hp-on-rolled-allies": "Clear 2 HP on Rolled Allies",
  },
  "subclass.druid.warden-of-renewal.mastery#defender": {
    "effect.reduce-ally-hp-marked-by-1": "Reduce Ally HP Marked by 1",
  },
  "subclass.wizard.school-of-war.mastery#thrive-in-chaos": {
    "action.thrive-in-chaos": "Thrive in Chaos",
    "effect.target-marks-additional-hp": "Target Marks Additional HP",
  },
};

/** The English cards with the labels the manifest writes for their features. */
export function withEnglishLabels(contents, applied) {
  return contents.map((card) => ({
    ...card,
    features: card.features.map((feature) => {
      const key = `${card.id}#${feature.id}`;
      const labels = ENGLISH_LABELS[key];
      if (!labels) return feature;
      applied.add(key);
      return { ...feature, labels };
    }),
  }));
}
