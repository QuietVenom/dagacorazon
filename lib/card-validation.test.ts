import { describe, expect, it } from "vitest";
import ancestryDefinitions from "@/resources/cards/definitions/ancestries.json";
import ancestryContent from "@/resources/cards/content/en/ancestries.json";
import arcanaDefinitions from "@/resources/cards/definitions/domain-arcana.json";
import arcanaContent from "@/resources/cards/content/en/domain-arcana.json";
import codexDefinitions from "@/resources/cards/definitions/domain-codex.json";
import codexContent from "@/resources/cards/content/en/domain-codex.json";
import { validateCardCatalog } from "@/lib/card-validation";

describe("card catalog validation", () => {
  it("rejects executable adversary targets in Character Sheet cards", () => {
    const invalidDefinitions = structuredClone(arcanaDefinitions) as unknown as {
      cards: Array<{
        features: Array<{
          mechanicalCoverage: string;
          mechanics: unknown[];
        }>;
      }>;
    };
    const feature = invalidDefinitions.cards[0].features[0];
    feature.mechanicalCoverage = "partial";
    feature.mechanics = [{
      id: "invalid-adversary-effect",
      kind: "external",
      target: "adversary",
      effect: "mark-hit-point",
    }];

    const issues = validateCardCatalog([invalidDefinitions], [arcanaContent]);
    expect(issues.some((issue) => issue.message.includes("Unknown external target"))).toBe(true);
  });

  it("rejects translated or unknown mechanical keys", () => {
    const invalidDefinitions = structuredClone(arcanaDefinitions) as unknown as {
      cards: Array<{
        features: Array<{
          mechanicalCoverage: string;
          mechanics: unknown[];
        }>;
      }>;
    };
    const firstFeature = invalidDefinitions.cards[0].features[0];
    const firstCard = invalidDefinitions.cards[0] as Record<string, unknown>;
    firstCard.domain = "Arcanos";
    firstFeature.mechanicalCoverage = "structured";
    firstFeature.mechanics = [
      {
        id: "translated-stat",
        kind: "statModifier",
        stat: "evasión",
        operation: "add",
        value: { kind: "constant", value: 1 },
      },
    ];

    const issues = validateCardCatalog(
      [invalidDefinitions],
      [arcanaContent],
    );
    expect(issues.some((issue) => issue.message.includes("player stat key"))).toBe(
      true,
    );
    expect(issues.some((issue) => issue.message.includes("domain card metadata"))).toBe(
      true,
    );
  });

  it("rejects broken action references and duplicate action IDs", () => {
    const invalidDefinitions = structuredClone(codexDefinitions) as unknown as {
      cards: Array<{
        id: string;
        features: Array<{
          actions: Array<{ id: string; steps: Array<{ mechanicId: string }> }>;
        }>;
      }>;
    };
    const touched = invalidDefinitions.cards.find(
      (card) => card.id === "domain.codex.codex-touched",
    );
    if (!touched) throw new Error("Missing Codex-Touched fixture");
    touched.features[0].actions[0].steps[0].mechanicId = "missing-mechanic";
    touched.features[0].actions[1].id = touched.features[0].actions[0].id;

    const issues = validateCardCatalog([invalidDefinitions], [codexContent]);
    expect(issues.some((issue) => issue.message.includes("unknown mechanic"))).toBe(
      true,
    );
    expect(issues.some((issue) => issue.message.includes("Duplicate action"))).toBe(
      true,
    );
  });

  it("rejects loadout mechanics on non-Domain cards", () => {
    const invalidDefinitions = structuredClone(
      ancestryDefinitions,
    ) as unknown as {
      cards: Array<{
        features: Array<{ mechanics: unknown[] }>;
      }>;
    };
    invalidDefinitions.cards[0].features[0].mechanics = [
      {
        id: "invalid-move",
        kind: "cardMove",
        destination: "vault",
      },
      {
        id: "invalid-swap",
        kind: "cardSwap",
        outgoing: "self",
        incomingSelectionId: "vault-card",
        recallCost: "ignore",
      },
    ];

    const issues = validateCardCatalog(
      [invalidDefinitions],
      [ancestryContent],
    );
    expect(
      issues.some((issue) =>
        issue.message.includes("Only Domain Cards can move"),
      ),
    ).toBe(true);
    expect(
      issues.some((issue) =>
        issue.message.includes("Only Domain Cards can swap"),
      ),
    ).toBe(true);
  });

  it("rejects invalid trigger references, alternatives, and resource operations", () => {
    const invalidDefinitions = structuredClone(arcanaDefinitions) as unknown as {
      cards: Array<{
        id: string;
        features: Array<{
          mechanics: Array<Record<string, unknown>>;
          actions: Array<Record<string, unknown>>;
        }>;
      }>;
    };
    const touched = invalidDefinitions.cards.find(
      (card) => card.id === "domain.arcana.arcana-touched",
    );
    if (!touched) throw new Error("Missing Arcana-Touched fixture");
    touched.features[0].mechanics.push({
      id: "invalid-resource",
      kind: "resource",
      resource: "hope",
      operation: "mark",
      amount: { kind: "reference", source: "trigger", field: "anything" },
    });
    touched.features[0].actions[0].alternatives = [
      { id: "same", label: "One", steps: [] },
      { id: "same", label: "Two", steps: [] },
    ];

    const issues = validateCardCatalog([invalidDefinitions], [arcanaContent]);
    expect(issues.some((issue) => issue.message.includes("resource operation"))).toBe(true);
    expect(issues.some((issue) => issue.message.includes("trigger reference"))).toBe(true);
    expect(issues.some((issue) => issue.message.includes("alternative ID"))).toBe(true);
  });

  it("rejects dangling executable mechanics but permits actionless passive modifiers", () => {
    const invalidDefinitions = structuredClone(codexDefinitions) as unknown as { cards: Array<{ id: string; features: Array<{ mechanics: Array<Record<string, unknown>> }> }> };
    const banish = invalidDefinitions.cards.find((card) => card.id === "domain.codex.banish");
    if (!banish) throw new Error("Missing Banish fixture");
    banish.features[0].mechanics.push({ id: "dangling-roll", kind: "roll", rollType: "feature", dice: { count: { kind: "constant", value: 1 }, die: 6 } });
    banish.features[0].mechanics.push({ id: "passive-evasion", kind: "statModifier", stat: "evasion", operation: "add", value: { kind: "constant", value: 1 } });
    const issues = validateCardCatalog([invalidDefinitions], [codexContent]);
    expect(issues.some((issue) => issue.path.includes("dangling-roll") && issue.message.includes("not reachable"))).toBe(true);
    expect(issues.some((issue) => issue.path.includes("passive-evasion") && issue.message.includes("not reachable"))).toBe(false);
  });

  it("validates resource-aware bounds and typed immunity declarations", () => {
    const invalidDefinitions = structuredClone(codexDefinitions) as unknown as {
      cards: Array<{ id: string; features: Array<{ mechanics: Array<Record<string, unknown>>; actions: Array<Record<string, unknown>> }> }>;
    };
    const wave = invalidDefinitions.cards.find((card) => card.id === "domain.codex.disintegration-wave");
    const yarrow = invalidDefinitions.cards.find((card) => card.id === "domain.codex.book-of-yarrow");
    if (!wave || !yarrow) throw new Error("Missing resource/immunity fixtures");
    const waveInput = (wave.features[0].actions[1].inputs as Array<Record<string, unknown>>)[0];
    waveInput.maximum = { kind: "reference", source: "resource", resource: "stress", resourceValue: "unknown" };
    const immunity = yarrow.features[1].mechanics.find((mechanic) => mechanic.kind === "damageImmunity");
    if (!immunity) throw new Error("Missing immunity fixture");
    immunity.damageType = "acid";

    const issues = validateCardCatalog([invalidDefinitions], [codexContent]);
    expect(issues.some((issue) => issue.message.includes("Resource references require"))).toBe(true);
    expect(issues.some((issue) => issue.message.includes("Unsupported damage immunity"))).toBe(true);
  });

  it("rejects unusable action-input bounds and undeclared input references", () => {
    const invalidDefinitions = structuredClone(codexDefinitions) as unknown as {
      cards: Array<{
        id: string;
        features: Array<{
          mechanics: Array<Record<string, unknown>>;
          actions: Array<Record<string, unknown>>;
        }>;
      }>;
    };
    const wave = invalidDefinitions.cards.find(
      (card) => card.id === "domain.codex.disintegration-wave",
    );
    if (!wave) throw new Error("Missing Disintegration Wave fixture");
    const input = (wave.features[0].actions[1].inputs as Array<Record<string, unknown>>)[0];
    input.maximum = { kind: "constant", value: 20 };
    input.default = 21;
    const amount = wave.features[0].mechanics[1].amount as Record<string, unknown>;
    amount.inputId = "target-count";

    const issues = validateCardCatalog([invalidDefinitions], [codexContent]);
    expect(issues.some((issue) => issue.message.includes("default must be within"))).toBe(true);
    expect(issues.some((issue) => issue.message.includes("undeclared action input target-count"))).toBe(true);
  });
});

