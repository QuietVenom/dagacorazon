import { createTestPlayerCharacter } from "@/lib/test-support/player-character-builders";
import { describe, expect, it } from "vitest";
import {
  BEASTFORM_DEFINITIONS,
  assertValidBeastformCatalog,
  beastformEntryStress,
  getBeastformContent,
  resolveBeastformSelection,
} from "@/lib/beastform-catalog";
import {
  CardActionError,
  applyBeastformCharacterEvent,
  createCharacterCardInstance,
  deriveBeastformModifiers,
  enterBeastform,
  getActiveBeastform,
  leaveBeastform,
  isDomainActionRestrictedByBeastform,
  executeBeastformFeatureAction,
  restoreBeastformActionUse,
  completeShortRest,
} from "@/lib/card-runtime";
import { getCardDefinition } from "@/lib/card-catalog";
import {
  removeBeastformFavorite,
  saveBeastformFavorite,
} from "@/lib/card-runtime";
import { isValidBeastformFavorites } from "@/lib/beastform-catalog";
import type { BeastformSelection } from "@/lib/beastform-types";

const standard = (definitionId: string): BeastformSelection => ({
  definitionId,
  sourceDefinitionIds: [],
  advantageIds: [],
  featureIds: [],
});

const druidCards = () => [
  createCharacterCardInstance({
    id: "druid",
    definitionId: "class.druid",
    location: { kind: "always" },
  }),
];

const characterAtLevel = (level: number) => ({
  ...createTestPlayerCharacter(),
  baseStats: { ...createTestPlayerCharacter().baseStats, level, maxStress: 10 },
  marked: { ...createTestPlayerCharacter().marked, hope: 6, stress: 0, armorSlots: 2 },
});

describe("Beastform catalog", () => {
  it("contains exactly 24 sourced and explicitly curated forms", () => {
    expect(() => assertValidBeastformCatalog()).not.toThrow();
    expect(BEASTFORM_DEFINITIONS).toHaveLength(24);
    for (const form of BEASTFORM_DEFINITIONS) {
      expect(form.sourceRef.document).toBe(
        "content/daggerheart-srd/v1.0/core-materials/classes/druid.md",
      );
      expect(getBeastformContent(form.id)?.name).toBeTruthy();
      for (const feature of form.features) {
        expect(["structured", "partial", "manual"]).toContain(feature.mechanicalCoverage);
      }
    }
  });

  it("resolves standard, Evolved, and Hybrid profiles deterministically", () => {
    expect(resolveBeastformSelection(standard("beastform.agile-scout"), 1)).toMatchObject({
      trait: "agility",
      traitBonus: 1,
      evasionBonus: 2,
      attack: { range: "Melee", trait: "agility", damage: "d4", damageType: "Physical" },
    });
    expect(resolveBeastformSelection({
      ...standard("beastform.legendary-beast"),
      sourceDefinitionIds: ["beastform.agile-scout"],
    }, 3)).toMatchObject({
      traitBonus: 2,
      evasionBonus: 4,
      // The +6 is a bonus to every Damage Roll while the form lasts.
      damageRollBonus: 6,
      attack: { damage: "d4" },
    });

    const sources = ["beastform.agile-scout", "beastform.pack-predator"];
    const advantages = sources.flatMap((id) => {
      const definition = BEASTFORM_DEFINITIONS.find((item) => item.id === id)!;
      return definition.advantageIds.map((advantageId) => `${id}#${advantageId}`);
    }).slice(0, 4);
    const features = sources.flatMap((id) => {
      const definition = BEASTFORM_DEFINITIONS.find((item) => item.id === id)!;
      return definition.features.map((feature) => `${id}#${feature.id}`);
    }).slice(0, 2);
    const hybrid = resolveBeastformSelection({
      definitionId: "beastform.legendary-hybrid",
      sourceDefinitionIds: sources,
      advantageIds: advantages,
      featureIds: features,
    }, 3);
    expect(hybrid).toMatchObject({ sourceDefinitionIds: sources });
    expect(hybrid.advantages).toHaveLength(4);
    expect(hybrid.features).toHaveLength(2);

    const mythicSources = ["beastform.agile-scout", "beastform.pack-predator", "beastform.winged-beast"];
    const mythicAdvantages = mythicSources.flatMap((id) => {
      const definition = BEASTFORM_DEFINITIONS.find((item) => item.id === id)!;
      return definition.advantageIds.map((advantageId) => `${id}#${advantageId}`);
    }).slice(0, 5);
    const mythicFeatures = mythicSources.flatMap((id) => {
      const definition = BEASTFORM_DEFINITIONS.find((item) => item.id === id)!;
      return definition.features.map((feature) => `${id}#${feature.id}`);
    }).slice(0, 3);
    const mythic = resolveBeastformSelection({
      definitionId: "beastform.mythic-hybrid",
      sourceDefinitionIds: mythicSources,
      advantageIds: mythicAdvantages,
      featureIds: mythicFeatures,
    }, 4);
    expect(mythic).toMatchObject({
      trait: "strength",
      traitBonus: 3,
      evasionBonus: 2,
      attack: { range: "Melee", trait: "strength", damage: "d12+10", damageType: "Physical" },
    });
    expect(mythic.advantages).toHaveLength(5);
    expect(mythic.features).toHaveLength(3);
  });

  it("rejects ineligible and malformed composition references", () => {
    expect(() => resolveBeastformSelection(standard("beastform.armored-sentry"), 1)).toThrow("beastform-ineligible");
    expect(() => resolveBeastformSelection({
      ...standard("beastform.legendary-beast"),
      sourceDefinitionIds: ["beastform.armored-sentry"],
    }, 3)).toThrow("beastform-invalid-source");
  });

  it("preserves representative Tier 2–4 defenses and Evolved damage", () => {
    const sentry = resolveBeastformSelection(standard("beastform.armored-sentry"), 2);
    expect(sentry.features.find((feature) => feature.id === "armored-shell")?.effects).toEqual(expect.arrayContaining([
      { kind: "physicalResistance" },
    ]));
    const behemoth = resolveBeastformSelection(standard("beastform.massive-behemoth"), 4);
    expect(behemoth.features.find((feature) => feature.id === "undaunted")?.effects).toContainEqual({ kind: "thresholdModifier", value: 2 });
    // The die steps up; the +9 is a bonus to every Damage Roll, not the form's.
    expect(resolveBeastformSelection({
      ...standard("beastform.mythic-beast"),
      sourceDefinitionIds: ["beastform.powerful-beast"],
    }, 4)).toMatchObject({ damageRollBonus: 9, attack: { damage: "d12+4" } });
  });
});

describe("Beastform runtime", () => {
  it("charges a Hybrid its extra Stress on a normal entry and with Evolution", () => {
    const sources = ["beastform.agile-scout", "beastform.pack-predator", "beastform.winged-beast"];
    const parts = (pick: (definition: (typeof BEASTFORM_DEFINITIONS)[number]) => string[]) =>
      sources.flatMap((id) => pick(BEASTFORM_DEFINITIONS.find((item) => item.id === id)!).map((part) => `${id}#${part}`));
    const selection: BeastformSelection = {
      definitionId: "beastform.mythic-hybrid",
      sourceDefinitionIds: sources,
      advantageIds: parts((definition) => [...definition.advantageIds]).slice(0, 5),
      featureIds: parts((definition) => definition.features.map((feature) => feature.id)).slice(0, 3),
    };
    // Known from the form alone, before its parts are chosen.
    expect(beastformEntryStress("beastform.mythic-hybrid")).toBe(3);
    expect(beastformEntryStress("beastform.legendary-hybrid")).toBe(2);
    expect(beastformEntryStress("beastform.agile-scout")).toBe(1);
    expect(beastformEntryStress("beastform.mythic-hybrid", true)).toBe(2);
    expect(beastformEntryStress("beastform.agile-scout", true)).toBe(0);

    const normal = enterBeastform({ character: characterAtLevel(10), cards: druidCards(), selection });
    expect(normal.character.marked).toMatchObject({ stress: 3, hope: 6 });
    const evolved = enterBeastform({ character: characterAtLevel(10), cards: druidCards(), selection, evolutionTrait: "instinct" });
    expect(evolved.character.marked).toMatchObject({ stress: 2, hope: 3 });
  });

  it("enters normally or with Evolution atomically and preserves Armor Slots", () => {
    const normal = enterBeastform({
      character: characterAtLevel(1),
      cards: druidCards(),
      selection: standard("beastform.agile-scout"),
    });
    expect(normal.character.marked).toMatchObject({ stress: 1, hope: 6, armorSlots: 2 });
    expect(getActiveBeastform(normal.cards, normal.character)?.name).toBe("Agile Scout");
    expect(deriveBeastformModifiers(normal.cards, normal.character)).toEqual(expect.arrayContaining([
      expect.objectContaining({ stat: "agility", value: 1 }),
      expect.objectContaining({ stat: "evasion", value: 2 }),
    ]));
    const left = leaveBeastform(normal.cards);
    expect(getActiveBeastform(left, normal.character)).toBeUndefined();
    expect(normal.character.marked.armorSlots).toBe(2);

    const evolved = enterBeastform({
      character: characterAtLevel(1),
      cards: druidCards(),
      selection: standard("beastform.agile-scout"),
      evolutionTrait: "instinct",
    });
    expect(evolved.character.marked).toMatchObject({ stress: 0, hope: 3 });
    expect(evolved.cards[0].states["hope-evolution.evolution-trait"]).toEqual({ kind: "mode", value: "instinct" });
  });

  it("uses card-derived resource capacity for Beastform costs", () => {
    const atEase = createCharacterCardInstance({
      id: "vengeance-foundation",
      definitionId: "subclass.guardian.vengeance.foundation",
      location: { kind: "always" },
    });
    const fullBaseTrack = {
      ...characterAtLevel(1),
      marked: { ...characterAtLevel(1).marked, stress: 10 },
    };
    const entered = enterBeastform({
      character: fullBaseTrack,
      cards: [...druidCards(), atEase],
      selection: standard("beastform.agile-scout"),
    });
    expect(entered.character.marked.stress).toBe(11);
  });

  it("rolls back failed entry and exits a form only on the last Hit Point", () => {
    const cards = druidCards();
    const lowStress = { ...characterAtLevel(1), marked: { ...characterAtLevel(1).marked, stress: 10 } };
    expect(() => enterBeastform({ character: lowStress, cards, selection: standard("beastform.agile-scout") })).toThrow(CardActionError);
    expect(cards[0].states["beastform.beastform"]).toEqual({ kind: "beastform", selection: null });

    // Fragile is the player's call: a mark that is not the last one keeps the form.
    const entered = enterBeastform({ character: characterAtLevel(1), cards, selection: standard("beastform.agile-scout") });
    const hurt = { ...entered.character, marked: { ...entered.character.marked, hp: 2 } };
    const afterDamage = applyBeastformCharacterEvent({ character: hurt, cards: entered.cards, event: { kind: "resourceChanged" } });
    expect(getActiveBeastform(afterDamage, hurt)).toBeDefined();

    const household = enterBeastform({ character: characterAtLevel(1), cards, selection: standard("beastform.household-friend") });
    const lastHpCharacter = { ...household.character, marked: { ...household.character.marked, hp: household.character.baseStats.maxHp } };
    expect(getActiveBeastform(applyBeastformCharacterEvent({ character: lastHpCharacter, cards: household.cards, event: { kind: "resourceChanged" } }), lastHpCharacter)).toBeUndefined();
  });

  it("restricts Domain spell actions while transformed", () => {
    const runeWard = createCharacterCardInstance({
      id: "rune-ward",
      definitionId: "domain.arcana.rune-ward",
      location: { kind: "domain", zone: "loadout" },
    });
    const entered = enterBeastform({
      character: characterAtLevel(1),
      cards: [...druidCards(), runeWard],
      selection: standard("beastform.agile-scout"),
    });
    const definition = getCardDefinition("domain.arcana.rune-ward");
    if (!definition) throw new Error("Missing Rune Ward");
    expect(isDomainActionRestrictedByBeastform(entered.cards, entered.character, definition)).toBe(true);
    expect(entered.character.marked.hope).toBe(6);
  });

  it("leaves Elemental Incarnation on until a rest or the player clears it", () => {
    const incarnation = createCharacterCardInstance({
      id: "incarnation",
      definitionId: "subclass.druid.warden-of-the-elements.foundation",
      location: { kind: "always" },
    });
    incarnation.states["elemental-incarnation.channeling"] = { kind: "mode", value: "earth" };
    const hurt = { ...characterAtLevel(1), marked: { ...characterAtLevel(1).marked, hp: 3 } };
    const result = applyBeastformCharacterEvent({ character: hurt, cards: [incarnation], event: { kind: "resourceChanged" } });
    expect(result[0].states["elemental-incarnation.channeling"]).toEqual({ kind: "mode", value: "earth" });
  });

  it("executes only player-owned Beastform costs and rest uses", () => {
    const entered = enterBeastform({
      character: characterAtLevel(1), cards: druidCards(), selection: standard("beastform.agile-scout"),
    });
    const agile = executeBeastformFeatureAction({
      character: entered.character, cards: entered.cards, featureId: "agile", actionId: "move-far",
    });
    expect(agile.character.marked.hope).toBe(5);
    expect(agile.externalInstructions).toEqual([]);
    expect(agile.rollRequests).toEqual([]);

    const grazer = enterBeastform({
      character: characterAtLevel(1), cards: druidCards(), selection: standard("beastform.nimble-grazer"),
    });
    const elusive = executeBeastformFeatureAction({
      character: grazer.character, cards: grazer.cards, featureId: "elusive-prey", actionId: "elusive-prey",
    });
    expect(elusive.character.marked.stress).toBe(2);
    expect(elusive.rollRequests).toEqual([]);
    expect(elusive.externalInstructions).toEqual([]);

    const winged = enterBeastform({
      character: characterAtLevel(2), cards: druidCards(), selection: standard("beastform.winged-beast"),
    });
    const used = executeBeastformFeatureAction({
      character: winged.character, cards: winged.cards, featureId: "birds-eye-view", actionId: "birds-eye-view",
    });
    expect(() => executeBeastformFeatureAction({
      character: used.character, cards: used.cards, featureId: "birds-eye-view", actionId: "birds-eye-view",
    })).toThrow("usage-exhausted");
    const rested = completeShortRest(used.cards, used.character);
    expect(() => executeBeastformFeatureAction({
      character: used.character, cards: rested, featureId: "birds-eye-view", actionId: "birds-eye-view",
    })).not.toThrow();

    const raptor = enterBeastform({
      character: characterAtLevel(8), cards: druidCards(), selection: standard("beastform.mythic-aerial-hunter"),
    });
    expect(getActiveBeastform(raptor.cards, raptor.character)?.features.find(
      (feature) => feature.id === "deadly-raptor",
    )?.actions).toEqual([]);
  });

  it("lets the player restore a used Beastform action as a correction", () => {
    const winged = enterBeastform({
      character: characterAtLevel(2), cards: druidCards(), selection: standard("beastform.winged-beast"),
    });
    const used = executeBeastformFeatureAction({
      character: winged.character, cards: winged.cards, featureId: "birds-eye-view", actionId: "birds-eye-view",
    });
    const restored = restoreBeastformActionUse(used.cards, "birds-eye-view", "birds-eye-view");
    expect(() => executeBeastformFeatureAction({
      character: used.character, cards: restored, featureId: "birds-eye-view", actionId: "birds-eye-view",
    })).not.toThrow();
    expect(() => restoreBeastformActionUse(restored, "birds-eye-view", "birds-eye-view")).toThrow("invalid-state");
  });

  it("rejects Beastform resource controls at global bounds", () => {
    const entered = enterBeastform({
      character: { ...characterAtLevel(1), marked: { ...characterAtLevel(1).marked, hope: 0 } },
      cards: druidCards(),
      selection: standard("beastform.agile-scout"),
    });
    expect(() => executeBeastformFeatureAction({
      character: entered.character, cards: entered.cards, featureId: "agile", actionId: "move-far",
    })).toThrow("insufficient-hope");

    const grazer = enterBeastform({
      character: characterAtLevel(1), cards: druidCards(), selection: standard("beastform.nimble-grazer"),
    });
    expect(() => executeBeastformFeatureAction({
      character: { ...grazer.character, marked: { ...grazer.character.marked, stress: 10 } },
      cards: grazer.cards, featureId: "elusive-prey", actionId: "elusive-prey",
    })).toThrow("stress-limit");
  });
});

describe("saved Beastform builds", () => {
  const favoritesOf = (cards: ReturnType<typeof druidCards>) => {
    const state = cards[0].states["beastform.beastform"];
    return state.kind === "beastform" ? (state.favorites ?? []) : [];
  };
  const evolved: BeastformSelection = {
    ...standard("beastform.legendary-beast"),
    sourceDefinitionIds: ["beastform.agile-scout"],
  };

  it("saves, replaces by name, and removes a build on the character", () => {
    let cards = saveBeastformFavorite(druidCards(), "  Fox  ", {
      ...standard("beastform.agile-scout"),
      usedActionIds: [],
    });
    cards = saveBeastformFavorite(cards, "Big fox", evolved);
    expect(favoritesOf(cards)).toEqual([
      { name: "Fox", selection: standard("beastform.agile-scout") },
      { name: "Big fox", selection: evolved },
    ]);
    cards = saveBeastformFavorite(cards, "Fox", standard("beastform.household-friend"));
    expect(favoritesOf(cards).map((item) => item.selection.definitionId)).toEqual([
      "beastform.household-friend",
      "beastform.legendary-beast",
    ]);
    cards = removeBeastformFavorite(cards, "Fox");
    expect(favoritesOf(cards).map((item) => item.name)).toEqual(["Big fox"]);
    expect(() => removeBeastformFavorite(cards, "Fox")).toThrow(CardActionError);
  });

  it("rejects a build the catalog cannot resolve, an empty name, and a thirteenth", () => {
    expect(() => saveBeastformFavorite(druidCards(), "Broken", standard("beastform.legendary-beast"))).toThrow(CardActionError);
    expect(() => saveBeastformFavorite(druidCards(), "   ", standard("beastform.agile-scout"))).toThrow(CardActionError);
    let cards = druidCards();
    for (let index = 0; index < 12; index += 1) {
      cards = saveBeastformFavorite(cards, `Build ${index}`, standard("beastform.agile-scout"));
    }
    expect(() => saveBeastformFavorite(cards, "One more", standard("beastform.agile-scout"))).toThrow(CardActionError);
    expect(() => saveBeastformFavorite(cards, "Build 3", evolved)).not.toThrow();
  });

  it("keeps saved builds through entering, using, resting, and leaving a form", () => {
    const saved = saveBeastformFavorite(druidCards(), "Bird", standard("beastform.winged-beast"));
    const entered = enterBeastform({ character: characterAtLevel(2), cards: saved, selection: standard("beastform.winged-beast") });
    const used = executeBeastformFeatureAction({
      character: entered.character, cards: entered.cards, featureId: "birds-eye-view", actionId: "birds-eye-view",
    });
    const rested = completeShortRest(used.cards, used.character);
    for (const cards of [entered.cards, used.cards, rested, leaveBeastform(rested)]) {
      expect(favoritesOf(cards as ReturnType<typeof druidCards>).map((item) => item.name)).toEqual(["Bird"]);
    }
  });

  it("accepts only a name and a composition in a stored build", () => {
    const build = { name: "Fox", selection: standard("beastform.agile-scout") };
    expect(isValidBeastformFavorites([build])).toBe(true);
    expect(isValidBeastformFavorites([build, build])).toBe(false);
    expect(isValidBeastformFavorites([{ ...build, note: "x" }])).toBe(false);
    expect(isValidBeastformFavorites([{ ...build, selection: { ...build.selection, usedActionIds: [] } }])).toBe(false);
    expect(isValidBeastformFavorites([{ ...build, name: " Fox" }])).toBe(false);
    expect(isValidBeastformFavorites([{ ...build, selection: standard("beastform.nope") }])).toBe(false);
  });
});
