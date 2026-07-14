import { declareDowntime } from "../dsl.mjs";

/**
 * Features whose official text changes the rest itself. The rest module shows
 * each as a reminder where it applies; none is enforced. An `extra-move` adds
 * a move row to the rest; with `toggle`, only while that toggle of the feature
 * is on.
 *
 * Transformation cards are authored by hand in
 * `resources/cards/definitions/transformations.json` and declare theirs there.
 *
 * Not declared: Wordsmith "Eloquent" gives an ally an additional downtime move,
 * which changes that ally's rest, not this character's.
 */

// "When you take a short rest, you can choose a long rest move instead of a
// short rest move."
declareDowntime("ancestry.clank", "efficient", {
  rest: "short",
  effect: "long-move-on-short-rest",
});

// "During a rest, you can drop into a trance to choose an additional downtime
// move."
declareDowntime("ancestry.elf", "celestial-trance", {
  rest: "any",
  effect: "extra-move",
  toggle: "trance",
});

// "Your party gains access to the Martial Preparation downtime move."
declareDowntime(
  "subclass.warrior.call-of-the-slayer.mastery",
  "martial-preparation",
  { rest: "any", effect: "move-option" },
);

// "During a short rest, you can choose a long rest downtime move instead."
declareDowntime("domain.bone.recovery", "main", {
  rest: "short",
  effect: "long-move-on-short-rest",
});

// "When you take a rest within your own Safe Haven, you can choose an
// additional downtime move."
declareDowntime("domain.codex.safe-haven", "main", {
  rest: "any",
  effect: "extra-move",
  toggle: "resting",
});

// "During a short rest, when you take the time to comfort another character
// while using the Tend to Wounds downtime move on them, clear an additional
// Hit Point on that character."
declareDowntime("domain.grace.soothing-speech", "main", {
  rest: "short",
  effect: "move-modifier",
  move: "tend-to-wounds",
});

// "As an additional downtime move you can choose, roll a d6 to see what you
// forage."
declareDowntime("domain.sage.forager", "main", {
  rest: "any",
  effect: "move-option",
});

// "During a rest, when you choose to repair your armor as a downtime move,
// your allies also clear an Armor Slot."
declareDowntime("domain.valor.armorer", "main", {
  rest: "any",
  effect: "move-modifier",
  move: "repair-armor",
});
