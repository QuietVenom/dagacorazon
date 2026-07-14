import { describe, expect, it } from "vitest";
import {
  parseClasses,
  parseDomain,
} from "@/scripts/card-catalog/parsers.mjs";

describe("card catalog SRD parsers", () => {
  it("parses Domain source text through an injected reader", async () => {
    const requested: string[] = [];
    const result = await parseDomain("arcana", async (path) => {
      requested.push(path);
      return `## Test Spell
*Level 1 Arcana Spell | Recall Cost: 0*

Make a Spellcast Roll and follow the rule text.`;
    });

    expect(requested).toEqual(["appendix/domain-cards/arcana.md"]);
    expect(result).toEqual({
      key: "domain-arcana",
      definitions: [
        expect.objectContaining({
          id: "domain.arcana.test-spell",
          family: "domain",
          domain: "Arcana",
          cardType: "spell",
          level: 1,
          recallCost: 0,
          features: [
            {
              id: "main",
              mechanicalCoverage: "manual",
              states: [],
              mechanics: [],
              actions: [],
            },
          ],
        }),
      ],
      contents: [
        {
          id: "domain.arcana.test-spell",
          name: "Test Spell",
          features: [
            {
              id: "main",
              name: "Test Spell",
              rulesText: "Make a Spellcast Roll and follow the rule text.",
            },
          ],
        },
      ],
    });
  });

  it("retains multiline Druid and Wizard Class Item text from the SRD", async () => {
    const result = await parseClasses();
    const classes = result.find((document) => document.key === "classes");
    const byId = new Map(
      (classes?.contents ?? []).map((entry) => [
        entry.id,
        entry as unknown as {
          id: string;
          details: { classItems: string };
        },
      ]),
    );

    expect(byId.get("class.druid")?.details.classItems).toBe(
      "A small bag of rocks and bones or a strange pendant found in the dirt",
    );
    expect(byId.get("class.wizard")?.details.classItems).toBe(
      "A book you're trying to translate or a tiny, harmless elemental pet",
    );
  });

  it("publishes a complete readable guide for every Class", async () => {
    const result = await parseClasses();
    const classes = result.find((document) => document.key === "classes");
    const guides = new Map(
      (classes?.contents ?? []).map((entry) => [
        entry.id,
        (entry as typeof entry & { guide?: string }).guide,
      ]),
    );

    expect(guides.size).toBe(9);
    for (const guide of guides.values()) {
      expect(guide).toContain("## Subclasses");
      expect(guide).toContain("## Background Questions");
      expect(guide).toContain("## Connections");
    }
    expect(guides.get("class.bard")).toContain(
      "### Troubadour\nPlay the Troubadour",
    );
    expect(guides.get("class.druid")).toContain("# Beastform Options");
    expect(guides.get("class.ranger")).toContain("# Ranger Companion");
  });
});
