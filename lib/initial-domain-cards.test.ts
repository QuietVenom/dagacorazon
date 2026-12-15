import { describe, expect, it } from "vitest";
import {
  INITIAL_DOMAIN_CARDS_PER_CLASS,
  INITIAL_DOMAIN_CARDS_PER_DOMAIN,
  assertCompleteInitialDomainCatalog,
  classDomainPair,
  initialDomainCardOptions,
} from "@/lib/initial-domain-cards";

const expectedPairs = {
  "class.bard": ["Grace", "Codex"],
  "class.druid": ["Sage", "Arcana"],
  "class.guardian": ["Valor", "Blade"],
  "class.ranger": ["Bone", "Sage"],
  "class.rogue": ["Midnight", "Grace"],
  "class.seraph": ["Splendor", "Valor"],
  "class.sorcerer": ["Arcana", "Midnight"],
  "class.warrior": ["Blade", "Bone"],
  "class.wizard": ["Codex", "Splendor"],
} as const;

describe("initial Domain Card reference catalog", () => {
  it("derives every canonical Class Domain pair from the Class card definition", () => {
    for (const [classId, pair] of Object.entries(expectedPairs)) {
      expect(classDomainPair(classId), classId).toEqual(pair);
    }
    expect(classDomainPair("class.unknown")).toBeUndefined();
    expect(classDomainPair("domain.sage.gifted-tracker")).toBeUndefined();
  });

  it("resolves six distinct, complete Level 1 cards per Class, three per Domain", () => {
    for (const [classId, pair] of Object.entries(expectedPairs)) {
      const options = initialDomainCardOptions(classId, "en");
      expect(options, classId).toHaveLength(INITIAL_DOMAIN_CARDS_PER_CLASS);
      expect(new Set(options.map((card) => card.id)).size).toBe(
        INITIAL_DOMAIN_CARDS_PER_CLASS,
      );
      for (const domain of pair) {
        expect(
          options.filter((card) => card.domain === domain),
          `${classId}:${domain}`,
        ).toHaveLength(INITIAL_DOMAIN_CARDS_PER_DOMAIN);
      }
      for (const card of options) {
        expect(card.family).toBe("domain");
        expect(card.level).toBe(1);
        expect(["ability", "spell", "grimoire"]).toContain(card.cardType);
        expect(card.recallCost).toBeGreaterThanOrEqual(0);
        expect(card.content.name.trim().length).toBeGreaterThan(0);
        expect(
          card.content.features.some(
            (feature) =>
              feature.name.trim().length > 0 &&
              feature.rulesText.trim().length > 0,
          ),
          card.id,
        ).toBe(true);
      }
    }
    expect(() => assertCompleteInitialDomainCatalog()).not.toThrow();
  });

  it("resolves Ranger's three Bone and three Sage cards and nothing else", () => {
    const options = initialDomainCardOptions("class.ranger", "en");
    expect(options.map((card) => card.id)).toEqual([
      "domain.bone.deft-maneuvers",
      "domain.bone.i-see-it-coming",
      "domain.bone.untouchable",
      "domain.sage.gifted-tracker",
      "domain.sage.natures-tongue",
      "domain.sage.vicious-entangle",
    ]);
    expect(options.every((card) => card.level === 1)).toBe(true);
    expect(new Set(options.map((card) => card.domain))).toEqual(
      new Set(["Bone", "Sage"]),
    );
  });

  it("keeps canonical IDs in Spanish, translated where the Domain is and English where it is not", () => {
    const options = initialDomainCardOptions("class.ranger", "es");
    // The list is ordered by the displayed name, so the order follows the language.
    expect(options.map((card) => card.id).sort()).toEqual(
      initialDomainCardOptions("class.ranger", "en")
        .map((card) => card.id)
        .sort(),
    );
    for (const card of options) {
      expect(["es", "en"]).toContain(card.contentLanguage);
      expect(card.content.features[0].rulesText.length).toBeGreaterThan(0);
    }
    expect(
      options.find((card) => card.id === "domain.bone.untouchable")
        ?.contentLanguage,
    ).toBe("es");
  });

  it("offers no cards without a selected canonical Class", () => {
    expect(initialDomainCardOptions("", "en")).toEqual([]);
    expect(initialDomainCardOptions("class.unknown", "en")).toEqual([]);
  });
});
