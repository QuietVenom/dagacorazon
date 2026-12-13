import { slugify } from "../text.mjs";

export const beastformFeatureConfig = new Map([
  // The Sheet does not know how severe a hit was: the player leaves the form.
  ["Fragile", { mechanicalCoverage: "partial", effects: [{ kind: "contextual", effect: "fragile" }] }],
  ["Thick Hide", { mechanicalCoverage: "structured", effects: [{ kind: "thresholdModifier", value: 2 }] }],
  ["Physical Defense", { mechanicalCoverage: "structured", effects: [{ kind: "thresholdModifier", value: 3 }] }],
  ["Hollow Bones", { mechanicalCoverage: "structured", effects: [{ kind: "thresholdModifier", value: -2 }] }],
  ["Undaunted", { mechanicalCoverage: "structured", effects: [{ kind: "thresholdModifier", value: 2 }] }],
  ["Armored Shell", { mechanicalCoverage: "partial", effects: [{ kind: "physicalResistance" }, { kind: "contextual", effect: "shell-armor-reduction" }] }],
  ...[
    "Agile", "Companion", "Hobbling Strike", "Pack Hunting", "Aquatic", "Venomous Bite",
    "Webslinger", "Cannonball", "Rampage", "Carrier", "Trample", "Venomous Strike",
    "Warning Hiss", "Fleet", "Takedown", "Bird's-Eye View", "Vicious Maul", "Snapping Strike",
    "Demolish", "Devastating Strikes", "Massive Stride", "Deadly Raptor", "Ocean Master",
    "Unyielding", "Evolved", "Hybrid Features", "Elusive Prey",
  ].map((name) => [name, { mechanicalCoverage: "partial", effects: [{ kind: "contextual", effect: slugify(name) }] }]),
]);

const beastformAction = (id, label, options = {}) => ({
  id,
  label,
  costs: options.costs ?? [],
  ...(options.roll ? { roll: options.roll } : {}),
  instructions: options.instructions ?? [],
  ...(options.refresh ? { refresh: options.refresh } : {}),
});
export const beastformFeatureActions = new Map([
  ["Agile", [beastformAction("move-far", "Spend 1 Hope — Move up to Far range", { costs: [{ resource: "hope", operation: "spend", amount: 1 }] })]],
  ["Elusive Prey", [beastformAction("elusive-prey", "Mark 1 Stress — Use Elusive Prey", { costs: [{ resource: "stress", operation: "mark", amount: 1 }] })]],
  ["Hobbling Strike", [beastformAction("hobbling-strike", "Mark 1 Stress — Use Hobbling Strike", { costs: [{ resource: "stress", operation: "mark", amount: 1 }] })]],
  ["Armored Shell", [beastformAction("retract-into-shell", "Mark 1 Armor Slot — Retract into shell", { costs: [{ resource: "armorSlots", operation: "mark", amount: 1 }] })]],
  ["Cannonball", [
    beastformAction("cannonball", "Mark 1 Stress — Use Cannonball", { costs: [{ resource: "stress", operation: "mark", amount: 1 }] }),
    beastformAction("cannonball-extra-target", "Spend 1 Hope — Add Cannonball target", { costs: [{ resource: "hope", operation: "spend", amount: 1 }] }),
  ]],
  ["Rampage", [beastformAction("rampage-proficiency", "Mark 1 Stress — Add 1 Proficiency", { costs: [{ resource: "stress", operation: "mark", amount: 1 }] })]],
  ["Trample", [beastformAction("trample", "Mark 1 Stress — Use Trample", { costs: [{ resource: "stress", operation: "mark", amount: 1 }] })]],
  ["Warning Hiss", [beastformAction("warning-hiss", "Mark 1 Stress — Use Warning Hiss", { costs: [{ resource: "stress", operation: "mark", amount: 1 }] })]],
  ["Fleet", [beastformAction("move-far", "Spend 1 Hope — Move up to Far range", { costs: [{ resource: "hope", operation: "spend", amount: 1 }] })]],
  ["Takedown", [beastformAction("takedown", "Mark 1 Stress — Use Takedown", { costs: [{ resource: "stress", operation: "mark", amount: 1 }] })]],
  ["Bird's-Eye View", [beastformAction("birds-eye-view", "Mark Bird's-Eye View used", { refresh: "rest" })]],
  ["Vicious Maul", [beastformAction("vicious-maul", "Spend 1 Hope — Use Vicious Maul", { costs: [{ resource: "hope", operation: "spend", amount: 1 }] })]],
  ["Snapping Strike", [beastformAction("snapping-strike", "Spend 1 Hope — Use Snapping Strike", { costs: [{ resource: "hope", operation: "spend", amount: 1 }] })]],
  ["Demolish", [beastformAction("demolish", "Spend 1 Hope — Use Demolish", { costs: [{ resource: "hope", operation: "spend", amount: 1 }] })]],
  ["Devastating Strikes", [beastformAction("devastating-strikes", "Mark 1 Stress — Use Devastating Strikes", { costs: [{ resource: "stress", operation: "mark", amount: 1 }] })]],
]);
