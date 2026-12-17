import { describe, expect, it } from "vitest";
import bladeDefinitions from "@/resources/cards/definitions/domain-blade.json";
import bladeContent from "@/resources/cards/content/en/domain-blade.json";
import {
  CARD_DEFINITIONS,
  getCard,
  getCardDefinition,
  getCards,
  resolveCardContentLanguage,
} from "@/lib/card-catalog";
import { validateCardCatalog } from "@/lib/card-validation";
import { PLAYER_DOMAIN_KEYS } from "@/lib/player-character";
import { feature, state } from "@/lib/card-catalog-test-helpers";

describe("Daggerheart card catalog", () => {
  it("contains the complete 279-card v1 catalog plus six v2 Transformations", () => {
    expect(CARD_DEFINITIONS).toHaveLength(285);

    const familyCounts = Object.fromEntries(
      ["ancestry", "community", "transformation", "class", "subclass", "domain"].map(
        (family) => [
          family,
          CARD_DEFINITIONS.filter((card) => card.family === family).length,
        ],
      ),
    );
    expect(familyCounts).toEqual({
      ancestry: 18,
      community: 9,
      transformation: 6,
      class: 9,
      subclass: 54,
      domain: 189,
    });
  });

  it("contains 21 cards per domain and the canonical type totals", () => {
    const domainCards = CARD_DEFINITIONS.filter(
      (card) => card.family === "domain",
    );
    for (const domain of PLAYER_DOMAIN_KEYS) {
      expect(domainCards.filter((card) => card.domain === domain)).toHaveLength(
        21,
      );
    }
    expect(
      domainCards.filter((card) => card.cardType === "ability"),
    ).toHaveLength(89);
    expect(
      domainCards.filter((card) => card.cardType === "spell"),
    ).toHaveLength(87);
    expect(
      domainCards.filter((card) => card.cardType === "grimoire"),
    ).toHaveLength(13);
  });

  it("models the Notorious Loadout exception explicitly", () => {
    const notorious = getCardDefinition("domain.grace.notorious");
    expect(notorious).toMatchObject({
      family: "domain",
      loadoutPolicy: { countsTowardLimit: false, vaultable: false, presentation: "features" },
    });
    const runeWard = getCardDefinition("domain.arcana.rune-ward");
    expect(runeWard).toMatchObject({
      family: "domain",
      loadoutPolicy: { countsTowardLimit: true, vaultable: true },
    });
  });

  it("audits every Codex, Grace, and Midnight feature without fallback coverage", () => {
    const expected = { Codex: 41, Grace: 21, Midnight: 21 } as const;
    for (const [domain, count] of Object.entries(expected)) {
      const features = CARD_DEFINITIONS
        .filter((card) => card.family === "domain" && card.domain === domain)
        .flatMap((card) => card.features);
      expect(features).toHaveLength(count);
      for (const item of features) {
        expect(["structured", "partial", "manual"]).toContain(item.mechanicalCoverage);
        if (item.mechanicalCoverage === "manual") {
          expect(item.manualReason?.trim().length).toBeGreaterThan(0);
        }
      }
    }
    expect(getCardDefinition("domain.grace.master-of-the-craft")).toMatchObject({
      loadoutPolicy: { vaultPermanent: true, vaultable: true },
    });
  });

  it("curates the Arcana, Blade, and Bone semantic edge cases explicitly", () => {
    expect(feature("domain.arcana.counterspell").mechanics).toEqual([
      expect.objectContaining({ kind: "roll", rollType: "spellcast", trait: "spellcast" }),
    ]);
    expect(feature("domain.blade.not-good-enough").mechanics).toContainEqual(
      expect.objectContaining({ kind: "rollTransform", eligibleFaces: [1, 2] }),
    );
    expect(getCardDefinition("domain.blade.vitality")).toMatchObject({
      loadoutPolicy: { vaultPermanent: true },
    });
    expect(state("domain.blade.vitality", "benefits")).toMatchObject({
      kind: "multiSelect", exact: 2,
      options: ["stress-slot", "hit-point-slot", "damage-thresholds"],
    });
    expect(feature("domain.blade.frenzy").mechanics).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: "statModifier", stat: "damageRolls", condition: { kind: "toggle", stateId: "frenzied", value: true } }),
      expect.objectContaining({ kind: "resourceRestriction", resource: "armorSlots", operation: "mark" }),
    ]));
    expect(feature("domain.bone.untouchable")).toMatchObject({
      activation: { kind: "equipped" },
      states: [],
      mechanics: [expect.objectContaining({ stat: "evasion", value: expect.objectContaining({ source: "trait", trait: "agility", multiplier: 0.5, round: "ceil" }) })],
    });
  });

  it("rejects malformed permanent selections and cyclic trait modifiers", () => {
    const invalidDefinitions = structuredClone(bladeDefinitions);
    const vitality = invalidDefinitions.cards.find((card) => card.id === "domain.blade.vitality");
    if (!vitality) throw new Error("Missing Vitality fixture");
    const selection = vitality.features[0].states[0];
    if (selection.kind !== "multiSelect") throw new Error("Missing multiSelect fixture");
    (selection as { exact: number }).exact = 4;
    const rage = invalidDefinitions.cards.find((card) => card.id === "domain.blade.rage-up");
    if (!rage) throw new Error("Missing Rage Up fixture");
    rage.features[0].mechanics.push({
      id: "cyclic-strength", kind: "statModifier", stat: "strength", operation: "add",
      value: { kind: "reference", source: "trait", trait: "agility" },
    } as never);
    const issues = validateCardCatalog([invalidDefinitions], [bladeContent]);
    expect(issues.map((issue) => issue.message)).toEqual(expect.arrayContaining([
      expect.stringContaining("Multi-selection"),
      expect.stringContaining("dependency cycle"),
    ]));
  });

  it("preserves family-specific invariants", () => {
    const ancestries = CARD_DEFINITIONS.filter(
      (card) => card.family === "ancestry",
    );
    for (const ancestry of ancestries) {
      expect(ancestry.activationMode).toBe("always");
      expect(ancestry.features.map((item) => item.position).sort()).toEqual([
        "bottom",
        "top",
      ]);
    }

    const subclasses = CARD_DEFINITIONS.filter(
      (card) => card.family === "subclass",
    );
    for (const tier of ["foundation", "specialization", "mastery"] as const) {
      expect(subclasses.filter((card) => card.tier === tier)).toHaveLength(18);
    }
  });

  it("explicitly curates all 27 Foundation subclass features", () => {
    const foundation = CARD_DEFINITIONS.filter(
      (card) => card.family === "subclass" && card.tier === "foundation",
    );
    const features = foundation.flatMap((card) => card.features);
    expect(foundation).toHaveLength(18);
    expect(features).toHaveLength(27);
    for (const item of features) {
      expect(["structured", "partial", "manual"]).toContain(item.mechanicalCoverage);
      if (item.mechanicalCoverage === "manual") expect(item.manualReason?.length).toBeGreaterThan(0);
    }
    expect(feature("subclass.bard.troubadour.foundation", "gifted-performer").states).toHaveLength(3);
    expect(feature("subclass.guardian.stalwart.foundation", "unwavering").mechanics).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: "statModifier", stat: "majorThreshold", value: { kind: "constant", value: 1 } }),
      expect.objectContaining({ kind: "statModifier", stat: "severeThreshold", value: { kind: "constant", value: 1 } }),
    ]));
    expect(feature("subclass.ranger.wayfinder.foundation", "path-forward")).toMatchObject({ mechanicalCoverage: "manual" });
    expect(feature("subclass.rogue.syndicate.foundation", "well-connected")).toMatchObject({ mechanicalCoverage: "manual" });
    expect(feature("subclass.sorcerer.primal-origin.foundation", "manipulate-magic").actions[0].alternatives).toHaveLength(2);
  });

  it("explicitly curates every Ancestry and Community feature", () => {
    const coverage = (family: "ancestry" | "community") =>
      CARD_DEFINITIONS.filter((card) => card.family === family)
        .flatMap((card) => card.features)
        .reduce<Record<string, number>>((counts, item) => {
          counts[item.mechanicalCoverage] = (counts[item.mechanicalCoverage] ?? 0) + 1;
          return counts;
        }, {});

    // Celestial Trance is partial: it owns the Trance toggle of the rest module.
    // Purposeful Design is structured: it owns the chosen Experience.
    // Surefooted is structured: it owns the ignored disadvantage on Agility.
    expect(coverage("ancestry")).toEqual({ structured: 7, partial: 19, manual: 10 });
    expect(coverage("community")).toEqual({ partial: 3, manual: 6 });

    for (const card of CARD_DEFINITIONS.filter(
      (candidate) => candidate.family === "ancestry" || candidate.family === "community",
    )) {
      for (const item of card.features) {
        if (item.mechanicalCoverage === "manual") {
          expect(item.manualReason?.length).toBeGreaterThan(0);
        }
        expect(item.actions.every((action) => action.trigger.kind === "manual")).toBe(true);
        expect(
          item.mechanics.every(
            (mechanic) =>
              ["statModifier", "resource", "state", "attackRange", "rollEdge"].includes(mechanic.kind) ||
              // A feature that works as a weapon rolls its own attack and damage.
              (mechanic.kind === "roll" &&
                (mechanic.rollType === "damage" || mechanic.rollType === "attack")),
          ),
        ).toBe(true);
      }
    }

    expect(state("ancestry.goblin", "danger-sense-use", "danger-sense")).toMatchObject({
      kind: "usage", refresh: "rest",
    });
    expect(state("community.orderborne", "dedicated-use", "dedicated")).toMatchObject({
      kind: "usage", refresh: "rest",
    });
    expect(state("community.seaborne", "tide-tokens", "know-the-tide")).toMatchObject({
      kind: "tokens",
      maximum: { kind: "reference", source: "level" },
      transitions: [{ event: "sessionEnd", operation: "clear" }],
    });
    expect(state("community.wanderborne", "nomadic-pack-use", "nomadic-pack")).toMatchObject({
      kind: "usage", refresh: "session",
    });
  });

  it("classifies every feature and links it to its SRD source", () => {
    for (const card of CARD_DEFINITIONS) {
      expect(card.sourceRef.document).toMatch(card.family === "transformation"
        ? /^https:\/\/www\.daggerheart\.com\/.*DH_SRD_2_2026_08_25\.pdf$/
        : /^content\/daggerheart-srd\/v1\.0\//);
      expect(card.sourceRef.heading.length).toBeGreaterThan(0);
      expect(card.features.length).toBeGreaterThan(0);
      for (const item of card.features) {
        expect(["structured", "partial", "manual"]).toContain(
          item.mechanicalCoverage,
        );
      }
    }
  });

  it("serves a card in the language it reports", () => {
    const id = "domain.arcana.rune-ward";
    expect(resolveCardContentLanguage("en", id)).toBe("en");
    for (const language of ["es", "pt-br"] as const) {
      const card = getCard(id, language);
      expect(card?.contentLanguage).toBe(resolveCardContentLanguage(language, id));
      if (card?.contentLanguage === "en") expect(card.content.name).toBe("Rune Ward");
    }
  });

  it("filters without exposing cards from unrelated families", () => {
    expect(getCards("en", { family: "domain", domain: "Arcana" })).toHaveLength(
      21,
    );
    expect(
      getCards("en", {
        family: "domain",
        domain: "Codex",
        cardType: "grimoire",
      }),
    ).toHaveLength(13);
    expect(
      getCards("en", {
        family: "subclass",
        classId: "class.seraph",
        tier: "foundation",
      }),
    ).toHaveLength(2);
  });
});


