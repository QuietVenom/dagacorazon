import { describe, expect, it } from "vitest";
import codexDefinitions from "@/resources/cards/definitions/domain-codex.json";
import codexContent from "@/resources/cards/content/en/domain-codex.json";
import { validateCardCatalog } from "@/lib/card-validation";

describe("card validation compatibility", () => {
  it("preserves the complete ordered issue contract", () => {
    const invalidDefinitions = structuredClone(codexDefinitions) as unknown as {
      cards: Array<{
        id: string;
        features: Array<{
          actions: Array<{
            id: string;
            steps: Array<{ mechanicId: string }>;
          }>;
        }>;
      }>;
    };
    const touched = invalidDefinitions.cards.find(
      (card) => card.id === "domain.codex.codex-touched",
    );
    if (!touched) {
      throw new Error("Missing Codex-Touched fixture");
    }
    touched.features[0].actions[0].steps[0].mechanicId = "missing-mechanic";
    touched.features[0].actions[1].id = touched.features[0].actions[0].id;

    expect(validateCardCatalog([invalidDefinitions], [codexContent])).toEqual([
      {
        path: "definitions[0].cards[14].features[0].actions[0].steps[0].mechanicId",
        message: "Action references an unknown mechanic.",
      },
      {
        path: "definitions[0].cards[14].features[0].actions[1].id",
        message: "Duplicate action ID.",
      },
      {
        path: "definitions[0].cards[14].features[0].mechanics.empower-spellcast-stress",
        message:
          "Executable mechanic empower-spellcast-stress is not reachable from an action.",
      },
    ]);
  });
});
