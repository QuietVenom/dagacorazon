import { afterEach, describe, expect, it } from "vitest";
import arcana from "@/resources/cards/definitions/domain-arcana.json";
import blade from "@/resources/cards/definitions/domain-blade.json";
import bone from "@/resources/cards/definitions/domain-bone.json";
import codex from "@/resources/cards/definitions/domain-codex.json";
import grace from "@/resources/cards/definitions/domain-grace.json";
import midnight from "@/resources/cards/definitions/domain-midnight.json";
import sage from "@/resources/cards/definitions/domain-sage.json";
import splendor from "@/resources/cards/definitions/domain-splendor.json";
import valor from "@/resources/cards/definitions/domain-valor.json";
import { AUDITED_DOMAIN_KEYS, DOMAIN_CURATION_MANIFESTS, assertDomainCuration } from "@/scripts/card-catalog/domain-curation/index.mjs";

const groups = Object.entries({ arcana, blade, bone, codex, grace, midnight, sage, splendor, valor }).map(([key, document]) => ({ key: `domain-${key}`, definitions: document.cards }));
type TestEntry = { cardId: string; featureId: string; build: (...args: unknown[]) => unknown };
const arcanaManifest = DOMAIN_CURATION_MANIFESTS.find((manifest: { key: string }) => manifest.key === "arcana") as unknown as { entries: TestEntry[] } | undefined;
if (!arcanaManifest) throw new Error("Missing Arcana manifest");
const originalArcanaEntries = [...arcanaManifest.entries];

describe("Domain curation manifests", () => {
  afterEach(() => {
    AUDITED_DOMAIN_KEYS.clear();
    AUDITED_DOMAIN_KEYS.add("arcana");
    AUDITED_DOMAIN_KEYS.add("blade");
    AUDITED_DOMAIN_KEYS.add("bone");
    arcanaManifest.entries = [...originalArcanaEntries];
  });

  it("accepts every completed Domain manifest as audited", () => {
    expect([...AUDITED_DOMAIN_KEYS].sort()).toEqual([
      "arcana",
      "blade",
      "bone",
      "codex",
      "grace",
      "midnight",
      "sage",
      "splendor",
      "valor",
    ]);
    expect(() => assertDomainCuration(groups)).not.toThrow();
  });

  it("rejects an audited domain after an exact manifest entry is removed", () => {
    arcanaManifest.entries = arcanaManifest.entries.slice(1);
    expect(() => assertDomainCuration(groups)).toThrow(/manifest mismatch/);
  });

  it("rejects an audited manual feature without an intentional rationale", () => {
    const completeArcana: Array<{ key: string; definitions: Array<{ id: string; features: Array<{ id: string; mechanicalCoverage: string; manualReason?: string }> }> }> = structuredClone(groups);
    const arcanaGroup = completeArcana.find((group) => group.key === "domain-arcana");
    if (!arcanaGroup) throw new Error("Missing Arcana fixture");
    const allFeatures = arcanaGroup.definitions.flatMap((card) => card.features.map((feature) => ({ card, feature })));
    arcanaManifest.entries = allFeatures.map(({ card, feature }) => ({ cardId: card.id, featureId: feature.id, build: () => ({}) }));
    for (const { feature } of allFeatures) {
      feature.mechanicalCoverage = "manual";
      feature.manualReason = "Reviewed as table-managed.";
    }
    allFeatures[0].feature.manualReason = "";
    AUDITED_DOMAIN_KEYS.add("arcana");
    expect(() => assertDomainCuration(completeArcana)).toThrow(/without rationale/);
  });
});
