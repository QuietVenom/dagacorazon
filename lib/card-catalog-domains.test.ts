import { describe, expect, it } from "vitest";
import sageDefinitions from "@/resources/cards/definitions/domain-sage.json";
import sageContent from "@/resources/cards/content/en/domain-sage.json";
import splendorDefinitions from "@/resources/cards/definitions/domain-splendor.json";
import splendorContent from "@/resources/cards/content/en/domain-splendor.json";
import valorDefinitions from "@/resources/cards/definitions/domain-valor.json";
import valorContent from "@/resources/cards/content/en/domain-valor.json";
import { validateCardCatalog } from "@/lib/card-validation";
import { feature, state } from "@/lib/card-catalog-test-helpers";

describe("reviewed Domain mappings", () => {
  it("models reviewed spell profiles and minimal entity-free controls", () => {
    // The rolls of the card are the one source of an attack.
    expect(feature("domain.codex.book-of-ava", "power-push").mechanics).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "roll", rollType: "spellcast", attack: true }),
        expect.objectContaining({ kind: "roll", rollType: "damage" }),
      ]),
    );
    const createConstruct = feature("domain.codex.book-of-exota", "create-construct");
    expect(createConstruct.states).toEqual([]);
    expect(feature("domain.grace.copycat").states).toContainEqual(expect.objectContaining({ kind: "textNote", maximumLength: 120 }));
    expect(feature("domain.codex.sigil-of-retribution").mechanics).toEqual([]);
    expect(feature("domain.valor.ground-pound").mechanics.some((mechanic) => mechanic.kind === "roll" && mechanic.rollType === "trait")).toBe(false);
  });

  it("maps the reviewed Codex boundaries without duplicate or fabricated controls", () => {
    expect(feature("domain.codex.teleport")).toMatchObject({
      states: [expect.objectContaining({ kind: "usage", refresh: "longRest" })],
      mechanics: [expect.objectContaining({ kind: "roll", rollType: "spellcast", difficulty: 16 })],
    });
    expect(feature("domain.codex.teleport").mechanics).toHaveLength(1);
    expect(feature("domain.codex.book-of-exota", "repudiate").mechanics).toEqual([
      expect.objectContaining({ kind: "roll", rollType: "spellcast" }),
    ]);
    expect(feature("domain.codex.book-of-ronin", "transform").mechanics).toEqual([
      expect.objectContaining({ id: "transform-spellcast-roll", difficulty: 15 }),
    ]);
    expect(feature("domain.codex.book-of-ronin", "eternal-enervation").mechanics).toEqual([
      expect.objectContaining({ id: "enervation-spellcast-roll" }),
    ]);
    expect(feature("domain.codex.book-of-ronin", "eternal-enervation").mechanics[0]).not.toHaveProperty("difficulty");
    expect(feature("domain.codex.disintegration-wave").actions[1]).toMatchObject({
      inputs: [expect.objectContaining({
        maximum: {
          kind: "reference",
          source: "resource",
          resource: "stress",
          resourceValue: "remainingCapacity",
        },
      })],
    });
    expect(feature("domain.codex.book-of-yarrow", "magic-immunity").mechanics).toContainEqual(
      expect.objectContaining({ kind: "damageImmunity", damageType: "magic" }),
    );
  });

  it("maps the reviewed Grace ownership, token, and owner-resource boundaries", () => {
    expect(state("domain.grace.inspirational-words", "inspiration-tokens")).toMatchObject({
      kind: "tokens",
      maximum: { kind: "reference", source: "trait", trait: "presence" },
      transitions: [expect.objectContaining({ event: "longRest", operation: "set" })],
    });
    // No cap, and no spend button: +5 for each token on every Damage Roll,
    // and the player clears the tokens with their own control.
    const upstagedTokens = state("domain.grace.never-upstaged", "current-tokens");
    expect(upstagedTokens).toMatchObject({ kind: "tokens" });
    expect(upstagedTokens).not.toHaveProperty("maximum");
    expect(feature("domain.grace.never-upstaged").actions.map((action) => action.id)).toEqual([
      "mark-stress-and-add-tokens",
    ]);
    expect(feature("domain.grace.never-upstaged").mechanics).toContainEqual({
      id: "damage-bonus", kind: "statModifier", stat: "damageRolls", operation: "add",
      value: { kind: "reference", source: "tracker", trackerId: "current-tokens", multiplier: 5 },
    });
    expect(feature("domain.grace.share-the-burden").mechanics.map((mechanic) => mechanic.kind)).toEqual([
      "resource",
      "resource",
    ]);
    expect(feature("domain.grace.master-of-the-craft")).toMatchObject({
      mechanicalCoverage: "structured",
      states: [
        {
          id: "experience-bonus",
          kind: "experienceBonus",
          tiers: [{ count: 1, bonus: 3 }, { count: 2, bonus: 2 }],
        },
      ],
    });
  });

  it("maps the reviewed Midnight rolls, independent costs, and token spends", () => {
    expect(feature("domain.midnight.chokehold").mechanics).toEqual([
      expect.objectContaining({ kind: "resource", resource: "stress" }),
      // Dice added to another damage roll: a Feature Roll, which takes no bonus.
      expect.objectContaining({ kind: "roll", rollType: "feature", dice: expect.objectContaining({ die: 6 }) }),
    ]);
    for (const id of ["glyph-of-nightfall", "hush"]) {
      expect(feature(`domain.midnight.${id}`).actions.map((action) => action.id)).toEqual([
        "spellcast-roll",
        "spend-hope",
      ]);
    }
    expect(feature("domain.midnight.dark-whispers").actions.map((action) => action.id)).toEqual([
      "mark-stress",
      "spellcast-roll",
    ]);
    expect(feature("domain.midnight.spellcharge").actions).toEqual([
      expect.objectContaining({ id: "spend-tokens-and-roll" }),
    ]);
    expect(feature("domain.midnight.night-terror")).toMatchObject({
      states: [expect.objectContaining({ refresh: "longRest" })],
      mechanics: [expect.objectContaining({ kind: "roll", dice: expect.objectContaining({ die: 6 }) })],
    });
    expect(feature("domain.midnight.twilight-toll")).toMatchObject({
      states: [expect.objectContaining({ kind: "tokens" })],
      mechanics: [
        expect.objectContaining({ kind: "state", operation: "spend" }),
        expect.objectContaining({ kind: "roll", dice: expect.objectContaining({ die: 12 }) }),
      ],
    });
    expect(feature("domain.midnight.twilight-toll").states[0]).not.toHaveProperty("maximum");
    expect(feature("domain.midnight.specter-of-the-dark").mechanics).toContainEqual(
      expect.objectContaining({ kind: "damageImmunity", damageType: "physical" }),
    );
  });

  it("maps Sage fixed and Proficiency-scaled rolls without entity state", () => {
    expect(feature("domain.sage.corrosive-projectile").mechanics).toContainEqual(
      expect.objectContaining({
        kind: "roll",
        rollType: "damage",
        dice: expect.objectContaining({
          count: { kind: "reference", source: "proficiency" },
          die: 6,
          modifier: { kind: "constant", value: 4 },
        }),
      }),
    );
    expect(feature("domain.sage.tempest").mechanics.filter(
      (mechanic) => mechanic.kind === "roll" && mechanic.rollType === "damage",
    )).toEqual([
      expect.objectContaining({ dice: expect.objectContaining({ count: { kind: "constant", value: 2 }, die: 20 }) }),
      expect.objectContaining({ dice: expect.objectContaining({ count: { kind: "constant", value: 3 }, die: 10 }) }),
      expect.objectContaining({ dice: expect.objectContaining({ count: { kind: "constant", value: 5 }, die: 6 }) }),
    ]);
    expect(state("domain.sage.fane-of-the-wilds", "current-tokens")).toMatchObject({
      kind: "tokens",
      transitions: [{
        event: "longRest",
        operation: "set",
        value: {
          kind: "reference",
          source: "ownedDomainCount",
          domain: "Sage",
        },
      }],
    });
    expect(state("domain.sage.fane-of-the-wilds", "current-tokens")).not.toHaveProperty("maximum");
    expect(feature("domain.sage.towering-stalk").states.some(
      (candidate) => candidate.kind === "beastform",
    )).toBe(false);
  });

  it("validates owned-domain, equipment, capacity, and scoped Proficiency declarations", () => {
    const invalidSage = structuredClone(sageDefinitions) as unknown as {
      cards: Array<{ id: string; features: Array<{ states: Array<Record<string, unknown>> }> }>;
    };
    const invalidSplendor = structuredClone(splendorDefinitions) as unknown as {
      cards: Array<{ id: string; features: Array<{ mechanics: Array<Record<string, unknown>> }> }>;
    };
    const invalidValor = structuredClone(valorDefinitions) as unknown as {
      cards: Array<{ id: string; features: Array<{ mechanics: Array<Record<string, unknown>> }> }>;
    };
    const fane = invalidSage.cards.find(
      (card) => card.id === "domain.sage.fane-of-the-wilds",
    );
    const voice = invalidSplendor.cards.find(
      (card) => card.id === "domain.splendor.voice-of-reason",
    );
    const bareBones = invalidValor.cards.find(
      (card) => card.id === "domain.valor.bare-bones",
    );
    if (!fane || !voice || !bareBones) {
      throw new Error("Missing shared primitive validation fixtures");
    }
    const transition = fane.features[0].states[0].transitions as Array<{
      value: Record<string, unknown>;
    }>;
    transition[0].value.domain = "Unknown";
    voice.features[0].mechanics[0].condition = {
      kind: "resourceAtCapacity",
      resource: "fear",
    };
    voice.features[0].mechanics[0].operation = "set";
    bareBones.features[0].mechanics[0].condition = {
      kind: "armorAbsent",
    };

    const issues = validateCardCatalog(
      [invalidSage, invalidSplendor, invalidValor],
      [sageContent, splendorContent, valorContent],
    );
    expect(issues.some((issue) => issue.message.includes("canonical English domain"))).toBe(true);
    expect(issues.some((issue) => issue.message.includes("Unknown character resource"))).toBe(true);
    expect(issues.some((issue) => issue.message.includes("currently support only add"))).toBe(true);
    expect(issues.some((issue) => issue.message.includes("Unknown card condition kind"))).toBe(true);
  });

  it("maps Splendor reminders and scoped Damage Roll Proficiency", () => {
    expect(feature("domain.splendor.voice-of-reason").mechanics).toEqual([
      expect.objectContaining({
        kind: "damageProficiencyModifier",
        condition: { kind: "resourceAtCapacity", resource: "stress" },
      }),
    ]);
    for (const id of ["life-ward", "shield-aura", "smite"]) {
      expect(feature(`domain.splendor.${id}`).states).toContainEqual(
        expect.objectContaining({ kind: "toggle" }),
      );
    }
    expect(feature("domain.splendor.stunning-sunlight").mechanics.filter(
      (mechanic) => mechanic.kind === "roll" && mechanic.rollType === "damage",
    )).toHaveLength(2);
    expect(feature("domain.splendor.resurrection").mechanics.map(
      (mechanic) => mechanic.kind === "roll" ? mechanic.rollType : mechanic.kind,
    )).toEqual(["spellcast", "feature"]);
  });

  it("maps Valor automatic equipment conditions and result-neutral Feature Rolls", () => {
    expect(feature("domain.valor.bare-bones").states).toEqual([]);
    expect(feature("domain.valor.bare-bones").mechanics.every(
      (mechanic) => mechanic.condition?.kind === "armorUnequipped",
    )).toBe(true);
    expect(feature("domain.valor.armorer").mechanics).toEqual([
      expect.objectContaining({
        kind: "statModifier",
        condition: { kind: "armorEquipped" },
      }),
    ]);
    expect(feature("domain.valor.full-surge")).toMatchObject({
      states: [
        expect.objectContaining({
          kind: "toggle",
          transitions: [{ event: "rest", operation: "clear" }],
        }),
        expect.objectContaining({ kind: "usage", refresh: "longRest" }),
      ],
    });
    expect(feature("domain.valor.unbreakable").mechanics).toEqual([
      expect.objectContaining({
        kind: "roll",
        rollType: "feature",
        dice: { count: { kind: "constant", value: 1 }, die: 6 },
      }),
      // "then place this card in your vault": the card moves itself.
      { id: "vault-card", kind: "cardMove", destination: "vault" },
    ]);
    expect(feature("domain.valor.unbreakable").states).toEqual([]);
  });
});


